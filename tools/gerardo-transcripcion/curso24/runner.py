"""Bounded Spanish course job; media stays exclusively on Windows/NAS."""
import hashlib
import json
import msvcrt
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time
import uuid

ROOT = Path(r'D:\staging\hermes-transcription-course')
BASE = Path(r'D:\staging\hermes-transcription')
STATE = ROOT / 'manifest.json'
GPU = r'C:\Windows\system32\nvidia-smi.exe'


def event(kind, **kw):
    line = json.dumps(dict(time=time.time(), kind=kind, **kw), ensure_ascii=False)
    with (ROOT / 'events.jsonl').open('a', encoding='utf-8') as f:
        f.write(line + '\n')
    print(line, flush=True)


def digest(stream):
    h = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1048576), b''):
        h.update(chunk)
    return h.hexdigest()


def save(path, value):
    tmp = path.with_name(path.name + '.' + uuid.uuid4().hex + '.tmp')
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding='utf-8')
    os.replace(tmp, path)


def run():
    import smbclient
    import spnego
    native = spnego.client
    def ntlm(*a, **kw):
        kw['options'] = kw.get('options', spnego.NegotiateOptions.none) | spnego.NegotiateOptions.use_ntlm
        return native(*a, **kw)
    spnego.client = ntlm
    locks = []
    try:
        # Lock the actual original kernel lock without modifying original contents.
        for path, mode in [(BASE / 'worker.lock', 'r+b'), (ROOT / 'worker.lock', 'a+b')]:
            lock = path.open(mode)
            lock.seek(0)
            try:
                msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
            except OSError:
                lock.close()
                raise RuntimeError('GPU worker lock occupied: ' + str(path))
            locks.append(lock)
        event('locked', pid=os.getpid(), global_lock=str(BASE / 'worker.lock'))
        creds = json.loads(sys.stdin.readline())
        smbclient.register_session('100.91.254.118', username=creds['username'], password=creds['password'],
                                   encrypt=True, auth_protocol='ntlm', connection_timeout=30)
        creds.clear()
        snapshot = json.loads((ROOT / 'inventory.json').read_text(encoding='utf-8'))
        names = ['05ManualDelCreador_01OrganizaTuTrabajo.mp4',
                 '05ManualDelCreador_02ManualParaCreadoresDeContenido.mp4',
                 '05ManualDelCreador_03EstrategiaParaGanerEnTiktok.mp4']
        assert [v['name'] for v in snapshot['pending']] == names
        assert snapshot['language'] == 'es' and len(snapshot['preserve_existing']) == 17
        assert snapshot['input'] == r'\\100.91.254.118\Projects\Tiktok\Learning\gerardoSantiago_course\videos'
        assert snapshot['output'] == r'\\100.91.254.118\Projects\Tiktok\Learning\gerardoSantiago_course\transcripts'
        state = json.loads(STATE.read_text(encoding='utf-8')) if STATE.exists() else {'items': {}}
        def source_stat(v):
            s = smbclient.stat(snapshot['input'] + '\\' + v['name'])
            if (s.st_size, s.st_mtime_ns) != (v['bytes'], v['mtime_ns']):
                raise RuntimeError('Source metadata changed: ' + v['name'])
        def remote_verify(path, count, sha):
            if smbclient.stat(path).st_size != count:
                raise RuntimeError('NAS byte count mismatch: ' + path)
            with smbclient.open_file(path, mode='rb') as f:
                if digest(f) != sha:
                    raise RuntimeError('NAS SHA256 mismatch: ' + path)
        def preserve():
            for v in snapshot['preserve_existing']:
                remote_verify(snapshot['output'] + '\\' + v['name'], v['bytes'], v['sha256'])
        preserve()
        for v in snapshot['pending']:
            source_stat(v)
            target = snapshot['output'] + '\\' + v['name'][:-4] + '.txt'
            if smbclient.path.exists(target):
                old = state['items'].get(v['name'])
                if not old or old['status'] not in ('prepared', 'verified'):
                    raise RuntimeError('Unknown output exists; refusing overwrite: ' + target)
                remote_verify(target, old['text_bytes'], old['text_sha256'])
                old['status'] = 'verified'
                save(STATE, state)
                event('resume_verified', name=v['name'])
            elif v['name'] in state['items'] and state['items'][v['name']]['status'] == 'verified':
                raise RuntimeError('Previously verified output missing: ' + target)
        event('preflight_verified', existing=17, sources=3, free_bytes=shutil.disk_usage('D:\\').free,
              gpu=subprocess.check_output([GPU, '--query-gpu=name,memory.free', '--format=csv,noheader'], text=True).strip())
        model = None
        dll_handles = []
        for v in snapshot['pending']:
            name = v['name']
            source_stat(v)
            source = snapshot['input'] + '\\' + name
            target = snapshot['output'] + '\\' + name[:-4] + '.txt'
            if smbclient.path.exists(target):
                old = state['items'][name]
                remote_verify(target, old['text_bytes'], old['text_sha256'])
                continue
            if shutil.disk_usage('D:\\').free < v['bytes'] + 2 * 1024**3:
                raise RuntimeError('Insufficient Windows stage space')
            stage = ROOT / 'stage'
            stage.mkdir(exist_ok=True)
            local = stage / name
            time.sleep(2)
            source_stat(v)
            event('stage_start', name=name, bytes=v['bytes'])
            copied = 0
            with smbclient.open_file(source, mode='rb') as inp, local.open('wb') as out:
                while chunk := inp.read(1048576):
                    copied += len(chunk)
                    if copied > v['bytes']:
                        raise RuntimeError('Source exceeds snapshot bound')
                    out.write(chunk)
            assert copied == v['bytes'] and local.stat().st_size == v['bytes']
            with local.open('rb') as f:
                source_hash = digest(f)
            with smbclient.open_file(source, mode='rb') as f:
                assert digest(f) == source_hash, 'Source/stage hash mismatch'
            source_stat(v)
            event('stage_verified', name=name, source_sha256=source_hash)
            if model is None:
                package = BASE / 'venv' / 'Lib' / 'site-packages' / 'nvidia'
                for dll in [package / 'cublas' / 'bin', package / 'cudnn' / 'bin']:
                    dll_handles.append(os.add_dll_directory(str(dll)))
                    os.environ['PATH'] = str(dll) + os.pathsep + os.environ['PATH']
                from faster_whisper import WhisperModel
                model = WhisperModel(str(BASE / 'model'), device='cuda', compute_type='int8_float16',
                                     cpu_threads=2, num_workers=1, local_files_only=True)
            started = time.monotonic()
            event('inference_start', name=name, language='es', task='transcribe')
            segments, info = model.transcribe(str(local), language='es', task='transcribe', beam_size=5,
                                               vad_filter=True, condition_on_previous_text=True)
            rows = []
            last_report = started
            for s in segments:
                rows.append({'id': s.id, 'start': s.start, 'end': s.end, 'text': s.text.strip(),
                             'avg_logprob': s.avg_logprob, 'no_speech_prob': s.no_speech_prob})
                if time.monotonic() - last_report > 60:
                    event('progress', name=name, audio_seconds=s.end, segments=len(rows))
                    last_report = time.monotonic()
            elapsed = time.monotonic() - started
            assert rows and info.language == 'es' and info.duration > 0
            assert rows[-1]['end'] <= info.duration + 2
            text = '\n'.join(s['text'] for s in rows if s['text'])
            assert text.strip()
            data = (text + '\n').encode('utf-8')
            text_hash = hashlib.sha256(data).hexdigest()
            metadata = {'name': name, 'language': info.language, 'task': 'transcribe', 'duration': info.duration,
                        'duration_after_vad': info.duration_after_vad, 'segment_count': len(rows),
                        'last_segment': rows[-1], 'generator_exhausted': True, 'seconds': elapsed,
                        'source_sha256': source_hash, 'text_sha256': text_hash, 'segments': rows}
            save(ROOT / (name[:-4] + '.segments.json'), metadata)
            item = {k: val for k, val in metadata.items() if k != 'segments'}
            item.update(status='prepared', text_bytes=len(data), destination=target,
                        source_bytes=v['bytes'], source_mtime_ns=v['mtime_ns'], model=str(BASE / 'model'),
                        device='cuda', compute_type='int8_float16', cpu_threads=2)
            state['items'][name] = item
            save(STATE, state)
            source_stat(v)
            temporary = target + '.' + uuid.uuid4().hex + '.tmp'
            with smbclient.open_file(temporary, mode='xb') as f:
                f.write(data)
            remote_verify(temporary, len(data), text_hash)
            # smbclient.rename uses replace_if_exists=False; no unknown output overwritten.
            smbclient.rename(temporary, target)
            remote_verify(target, len(data), text_hash)
            source_stat(v)
            item['status'] = 'verified'
            save(STATE, state)
            local.unlink()
            event('verified', name=name, destination=target, text_bytes=len(data), text_sha256=text_hash,
                  duration=info.duration, last_segment_end=rows[-1]['end'], segments=len(rows), seconds=elapsed)
        preserve()
        for v in snapshot['pending']:
            source_stat(v)
            item = state['items'][v['name']]
            assert item['status'] == 'verified'
            remote_verify(item['destination'], item['text_bytes'], item['text_sha256'])
        state['final_verification'] = {'preserved': 17, 'verified': 3, 'sources_unchanged': 3, 'time': time.time()}
        save(STATE, state)
        event('finished', selected=3, verified=3, preserved=17, sources_unchanged=3)
    finally:
        smbclient.reset_connection_cache()
        for lock in reversed(locks):
            lock.seek(0)
            msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)
            lock.close()


if __name__ == '__main__':
    try:
        run()
    except Exception as exc:
        event('error', type=type(exc).__name__, message=str(exc))
        raise
