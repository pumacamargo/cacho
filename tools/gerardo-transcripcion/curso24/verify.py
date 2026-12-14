"""Independent NAS verification: metadata/TXT only, never opens source media."""
import hashlib
import json
from pathlib import Path
import runpy
import subprocess
import smbclient

ROOT = Path(__file__).resolve().parent
loader = runpy.run_path(str(ROOT / 'launch-vps.py'))
script = r'''
from pathlib import Path
import hashlib,json,subprocess
p=Path(r'D:\staging\hermes-transcription-course')
b=Path(r'D:\staging\hermes-transcription')
result={'manifest': json.loads((p/'manifest.json').read_text(encoding='utf-8')),
        'events': (p/'events.jsonl').read_text(encoding='utf-8'),
        'stage_files': [x.name for x in (p/'stage').iterdir()],
        'original_scripts': {n:hashlib.sha256((b/n).read_bytes()).hexdigest() for n in ['runner.py','launcher.py']}}
result['processes']=subprocess.check_output(['powershell','-NoProfile','-Command',
    'Get-CimInstance Win32_Process | Where-Object { $_.Name -match "python" } | Select-Object ProcessId,CommandLine | ConvertTo-Json -Compress'],text=True)
print(json.dumps(result,ensure_ascii=False))
'''
r = subprocess.run(loader['SSH'] + [loader['PYTHON'] + '-'], input=script, text=True, capture_output=True, check=True, timeout=30)
remote = json.loads(r.stdout)
(ROOT / 'windows-final-evidence.json').write_text(json.dumps(remote, ensure_ascii=False, indent=2), encoding='utf-8')
manifest = remote['manifest']
assert manifest['final_verification']['verified'] == 3
assert not remote['stage_files']
for name, expected in remote['original_scripts'].items():
    assert hashlib.sha256((ROOT.parent / 'creators-transcription' / name).read_bytes()).hexdigest() == expected
snapshot = json.loads(Path('/root/.hermes/cache/scratch/course-pc-transcription/inventory.json').read_text())
secret = loader['credential']()
try:
    smbclient.register_session('100.91.254.118', username=secret['username'], password=secret['password'], encrypt=True)
    secret.clear()
    results = []
    for v in snapshot['preserve_existing']:
        with smbclient.open_file(snapshot['output'] + '\\' + v['name'], mode='rb') as f:
            data = f.read()
        assert len(data) == v['bytes'] and hashlib.sha256(data).hexdigest() == v['sha256']
    for v in snapshot['pending']:
        # Stat only: no media transferred to VPS.
        s = smbclient.stat(snapshot['input'] + '\\' + v['name'])
        assert (s.st_size, s.st_mtime_ns) == (v['bytes'], v['mtime_ns'])
        item = manifest['items'][v['name']]
        assert item['status'] == 'verified' and item['language'] == 'es' and item['generator_exhausted']
        with smbclient.open_file(item['destination'], mode='rb') as f:
            data = f.read()
        assert len(data) == item['text_bytes'] and hashlib.sha256(data).hexdigest() == item['text_sha256']
        text = data.decode('utf-8')
        result = {'path': item['destination'], 'bytes': len(data), 'sha256': item['text_sha256'],
                  'duration': item['duration'], 'segment_count': item['segment_count'],
                  'last_segment_end': item['last_segment']['end'], 'tail_gap': item['duration'] - item['last_segment']['end'],
                  'start': text[:700], 'end': text[-700:]}
        results.append(result)
    report = {'independently_verified_outputs': len(results), 'preserved_existing_hashes': 17,
              'sources_metadata_unchanged': 3, 'original_scripts_unchanged': True,
              'windows_stage_empty': True, 'results': results, 'windows_processes': remote['processes']}
    (ROOT / 'verification.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))
finally:
    secret.clear()
    smbclient.reset_connection_cache()
