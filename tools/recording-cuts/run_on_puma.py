#!/usr/bin/env python3
"""Send ONLY runner/plan text to PumaDeskAsus and execute over existing pumassh.
No media transfer, no credentials handling, no global installation.
"""
import argparse
import base64
import json
from pathlib import Path
import subprocess


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--setup', action='store_true', help='Explicitly download portable ffmpeg into LOCALAPPDATA (once)')
    ap.add_argument('--plan', type=Path, help='Plan made by cut_recordings.py; outputs must point to NAS')
    ap.add_argument('--pumassh', default='/root/.local/bin/pumassh')
    args = ap.parse_args()
    if not args.setup and not args.plan:
        ap.error('choose --setup or --plan')
    runner = Path(__file__).with_name('cut-recordings.ps1').read_bytes()
    command = '$d="$env:LOCALAPPDATA\\Arturo\\recording-cuts"; New-Item -ItemType Directory -Force $d | Out-Null; '
    command += '[IO.File]::WriteAllBytes("$d\\cut-recordings.ps1",[Convert]::FromBase64String("' + base64.b64encode(runner).decode() + '")); '
    if args.setup:
        command += '& "$d\\cut-recordings.ps1" -Setup; '
    if args.plan:
        data = args.plan.read_bytes()
        plan = json.loads(data)
        # Execution on Windows must keep raw media and derivatives on the NAS.
        for job in plan['jobs']:
            for key in ('input', 'output'):
                path = job[key].replace('/', '\\').lower()
                if not (path.startswith('p:\\tiktok\\') or path.startswith('\\\\polaris\\projects\\tiktok\\')):
                    ap.error(f'{key} must remain on NAS P:\\Tiktok or \\\\Polaris\\Projects\\Tiktok')
        command += '[IO.File]::WriteAllBytes("$d\\plan.json",[Convert]::FromBase64String("' + base64.b64encode(data).decode() + '")); '
        command += '& "$d\\cut-recordings.ps1" -Plan "$d\\plan.json"; '
    raise SystemExit(subprocess.run([args.pumassh, command]).returncode)


if __name__ == '__main__':
    main()
