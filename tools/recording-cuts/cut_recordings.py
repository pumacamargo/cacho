#!/usr/bin/env python3
"""Plan/cut renamed recordings. No network, upload or implicit raw offsets.
Reference times set LENGTH only. --start explicitly selects the raw offset;
--offsets JSON {"01A": 1.2, ...} overrides it. Markdown curated rows win over
scene detection JSON; filenames follow row ORDER, not obsolete scene IDs.
"""
import argparse
import json
import math
from pathlib import Path
import re
import subprocess
import sys


def intervals(case):
    md = case / 'breakdown_es.md'
    if md.exists():
        section = re.search(r'^## Recordings por intervalo\s*\n(.*?)(?=^## |\Z)', md.read_text(), re.M | re.S)
        if section:
            rows = re.findall(r'^\|\s*(\d+)\s*\|\s*([\d.]+)\s*[-–]\s*([\d.]+)\s*\|', section[1], re.M)
            if not rows:
                raise ValueError('Recordings table exists but cannot be parsed; refusing JSON fallback')
            return [(int(i), float(a), float(b)) for i, a, b in rows], str(md)
    path = case / 'shots/intervals.json'
    data = json.loads(path.read_text())
    return [(int(r['i']), float(r['start']), float(r['end'])) for r in data['intervals']], str(path)


def probe(binary, path):
    return json.loads(subprocess.check_output([binary, '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)]))


def geometry(p):
    v = next(s for s in p['streams'] if s['codec_type'] == 'video')
    rot = next((s['rotation'] for s in v.get('side_data_list', []) if 'rotation' in s), float(v.get('tags', {}).get('rotate', 0)))
    w, h = v['width'], v['height']
    return (h, w) if round(rot) % 180 else (w, h)


def build(args):
    rows, source = intervals(Path(args.case))
    if not rows or len({i for i, _, _ in rows}) != len(rows):
        raise ValueError('Empty/duplicate intervals')
    offsets = json.loads(Path(args.offsets).read_text()) if args.offsets else {}
    jobs = []
    for ordinal, (ref_id, a, b) in enumerate(rows, 1):
        name = f'{ordinal:02d}{args.variant}'
        if args.shot and ordinal not in args.shot:
            continue
        start = offsets.get(name, args.start)
        if start is None:
            raise ValueError(f'{name}: choose raw --start or --offsets; reference start is NOT raw start')
        if not all(math.isfinite(x) for x in (a, b, float(start))) or b <= a or float(start) < 0:
            raise ValueError(f'{name}: invalid interval/offset')
        duration = round(b-a, 6)
        inp = str(Path(args.recordings) / (name + '.mp4'))
        out = str(Path(args.output) / (name + '_corte.mp4'))
        # Windows paths must be generated on Linux as well.
        if '\\' in args.recordings:
            inp = args.recordings.rstrip('\\/') + '\\' + name + '.mp4'
        if '\\' in args.output:
            out = args.output.rstrip('\\/') + '\\' + name + '_corte.mp4'
        cmd = ['-v', 'error', '-nostdin', '-n', '-ss', str(start), '-i', inp, '-t', str(duration), '-map', '0:v:0', '-map', '0:a:0?']
        if args.mode == 'copy':
            cmd += ['-c', 'copy', '-avoid_negative_ts', 'make_zero']
        else:
            # Autorotate at native resolution. Never scale the coded landscape image.
            cmd += ['-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p', '-threads', '2', '-c:a', 'aac', '-b:a', '192k', '-metadata:s:v:0', 'rotate=0']
        cmd += ['-movflags', '+faststart', out]
        jobs.append(dict(name=name, reference_id=ref_id, reference_start=a, reference_end=b, start=float(start), duration=duration, mode=args.mode, input=inp, output=out, command=cmd))
    if not jobs or (args.shot and set(args.shot) - set(range(1, len(rows)+1))):
        raise ValueError('Unknown/empty shot selection')
    return dict(schema=1, source=source, total_rows=len(rows), jobs=jobs)


def run(plan, ffmpeg, ffprobe):
    prepared = []
    # Preflight the WHOLE batch before creating outputs.
    for j in plan['jobs']:
        out = Path(j['output'])
        for p in (out, Path(str(out)+'.jpg'), Path(str(out)+'.probe.json')):
            if p.exists():
                raise ValueError(f'Destination exists: {p}')
        p = probe(ffprobe, j['input'])
        if j['start'] + j['duration'] > float(p['format']['duration']) + 0.02:
            raise ValueError(f"{j['name']}: source too short")
        prepared.append((j, geometry(p)))
    for j, expected in prepared:
        out = Path(j['output'])
        out.parent.mkdir(parents=True, exist_ok=True)
        if j['mode'] == 'copy':
            print('WARNING copy: keyframe-approximate start/end; use exact for editing accuracy', flush=True)
        print('COMMAND', json.dumps([ffmpeg]+j['command']), flush=True)
        subprocess.run([ffmpeg]+j['command'], check=True)
        p = probe(ffprobe, out)
        if geometry(p) != expected:
            raise ValueError(f'Orientation mismatch: {out}')
        # An independently decoded native frame is mandatory, including copy mode.
        frame = str(out)+'.jpg'
        subprocess.run([ffmpeg, '-v', 'error', '-nostdin', '-n', '-i', str(out), '-frames:v', '1', '-threads', '1', frame], check=True)
        f = probe(ffprobe, frame)
        if geometry(f) != expected:
            raise ValueError(f'Frame geometry mismatch: {frame}')
        actual = float(p['format']['duration'])
        if j['mode'] == 'exact' and abs(actual-j['duration']) > 0.15:
            raise ValueError(f'Duration mismatch: {actual}')
        Path(str(out)+'.probe.json').write_text(json.dumps(dict(job=j, video=p, frame=f), indent=2))
        print(f"OK {out} {out.stat().st_size} bytes display={expected} duration={actual} requested={j['duration']} mode={j['mode']}", flush=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('case')
    ap.add_argument('--recordings', required=True)
    ap.add_argument('--output', required=True)
    ap.add_argument('--variant', default='A', choices=list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'))
    ap.add_argument('--start', type=float, help='Explicit raw start for all selected shots')
    ap.add_argument('--offsets', help='JSON map of raw offsets by recording name')
    ap.add_argument('--shot', type=int, action='append', help='Ordinal (repeatable); default all')
    ap.add_argument('--mode', choices=['copy', 'exact'], default='exact', help='copy is keyframe-approximate, NOT frame accurate')
    ap.add_argument('--plan', help='Write plan JSON exclusively (also usable on Windows)')
    ap.add_argument('--execute', action='store_true', help='Without this, plan only; never modifies media')
    ap.add_argument('--ffmpeg', default='ffmpeg')
    ap.add_argument('--ffprobe', default='ffprobe')
    args = ap.parse_args()
    plan = build(args)
    if args.plan:
        with open(args.plan, 'x') as f:
            json.dump(plan, f, indent=2)
    print(json.dumps(plan, indent=2), flush=True)
    if args.execute:
        run(plan, args.ffmpeg, args.ffprobe)


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, subprocess.CalledProcessError, KeyError) as exc:
        sys.exit(f'ERROR {exc}')
