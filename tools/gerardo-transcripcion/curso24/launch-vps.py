"""Foreground SSH supervisor. Secrets only encrypted SSH stdin, never files/args/logs."""
import base64
import hashlib
import json
import os
from pathlib import Path
import stat
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
SSH = ['ssh', '-i', '/root/.ssh/id_ed25519_pumadeskasus', '-o', 'IdentitiesOnly=yes',
       '-o', 'BatchMode=yes', '-o', 'StrictHostKeyChecking=yes', '-o', 'ConnectTimeout=10',
       '-o', 'ServerAliveInterval=30', '-o', 'ServerAliveCountMax=10', 'puma_@100.126.157.51']
PYTHON = r'D:\staging\hermes-transcription\venv\Scripts\python.exe -X utf8 '
REMOTE = r'D:\staging\hermes-transcription-course'


def credential():
    fd = os.open('/root/.config/pumassh/polaris.json', os.O_RDONLY | os.O_NOFOLLOW)
    info = os.fstat(fd)
    if not stat.S_ISREG(info.st_mode) or info.st_uid != os.getuid() or stat.S_IMODE(info.st_mode) & 0o077:
        os.close(fd)
        raise RuntimeError('Unsafe NAS credential file')
    with os.fdopen(fd, encoding='utf-8') as f:
        secret = json.load(f)
    assert secret.get('username') and secret.get('password')
    return secret


def deploy():
    inventory = Path('/root/.hermes/cache/scratch/course-pc-transcription/inventory.json').read_bytes()
    files = {'runner.py': (ROOT / 'runner.py').read_bytes(), 'inventory.json': inventory}
    script = 'from pathlib import Path\nimport base64,hashlib,json\np=Path(' + repr(REMOTE) + ')\np.mkdir(exist_ok=True)\n'
    for name, data in files.items():
        script += 'f=p/' + repr(name) + '\nd=base64.b64decode(' + repr(base64.b64encode(data).decode()) + ')\n'
        script += "if f.exists() and f.read_bytes()!=d: raise RuntimeError('Existing task file differs: '+str(f))\nf.write_bytes(d)\nprint(str(f),hashlib.sha256(f.read_bytes()).hexdigest())\n"
    # Validate original pipeline files match the read mirror, do not change them.
    for name in ['runner.py', 'launcher.py']:
        expected = hashlib.sha256((ROOT.parent / 'creators-transcription' / name).read_bytes()).hexdigest()
        script += 'assert hashlib.sha256(Path(' + repr('D:/staging/hermes-transcription/' + name) + ').read_bytes()).hexdigest()==' + repr(expected) + '\n'
    subprocess.run(SSH + [PYTHON + '-'], input=script, text=True, check=True, timeout=30)


if __name__ == '__main__':
    if sys.argv[1:] == ['--deploy']:
        deploy()
    elif sys.argv[1:] == ['--batch']:
        secret = credential()
        try:
            with (ROOT / 'worker-stdout.log').open('a', encoding='utf-8', buffering=1) as log:
                process = subprocess.Popen(SSH + [PYTHON + REMOTE + r'\runner.py'], stdin=subprocess.PIPE,
                                           stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True,
                                           encoding='utf-8')
                process.stdin.write(json.dumps(secret) + '\n')
                process.stdin.close()
                secret.clear()
                for line in process.stdout:
                    print(line, end='', flush=True)
                    log.write(line)
                code = process.wait()
                print('WINDOWS_SSH_WORKER_EXIT=' + str(code), flush=True)
                log.write('WINDOWS_SSH_WORKER_EXIT=' + str(code) + '\n')
            raise SystemExit(code)
        finally:
            secret.clear()
    else:
        raise SystemExit('Usage: launch-vps.py --deploy | --batch')
