"""Transcribe el material de una campana de clipping (NAS -> staging local -> TXT/SRT al NAS).

Reutiliza el patron del runner del curso: credenciales por stdin, copia con hash, GPU, publicacion
con temp+rename y verificacion por lectura de vuelta. Un video por corrida; el inventario va en
inventory.json para que el trabajo sea reproducible y auditable.
"""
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

ROOT = Path(r'D:\staging\hermes-transcription-clipping')
BASE = Path(r'D:\staging\hermes-transcription')
STATE = ROOT / 'manifest.json'
EVENTS = ROOT / 'events.jsonl'
INVENTORY = ROOT / 'inventory.json'
GPU = r'C:\Windows\system32\nvidia-smi.exe'
FFPROBE = r'D:\staging\creator-av-audit\bin\ffprobe.exe'


def event(kind, **kw):
    line = json.dumps(dict(time=time.time(), kind=kind, **kw), ensure_ascii=False)
    with EVENTS.open('a', encoding='utf-8') as f:
        f.write(line + '\n')
    print(line, flush=True)


def digest(stream):
    h = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1048576), b''):
        h.update(chunk)
    return h.hexdigest()


def sha_bytes(data):
    return hashlib.sha256(data).hexdigest()


def save(path, value):
    tmp = path.with_name(path.name + '.' + uuid.uuid4().hex + '.tmp')
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding='utf-8')
    os.replace(tmp, path)


def srt_timestamp(seconds):
    ms = int(round(seconds * 1000))
    hours, rest = divmod(ms, 3600000)
    minutes, rest = divmod(rest, 60000)
    secs, millis = divmod(rest, 1000)
    return '%02d:%02d:%02d,%03d' % (hours, minutes, secs, millis)


def build_srt(rows):
    blocks = []
    for i, r in enumerate(rows, 1):
        blocks.append('%d\n%s --> %s\n%s\n' % (i, srt_timestamp(r['start']), srt_timestamp(r['end']), r['text']))
    return '\n'.join(blocks).encode('utf-8')


def run():
    import smbclient
    import spnego
    native = spnego.client

    def ntlm(*a, **kw):
        kw['options'] = kw.get('options', spnego.NegotiateOptions.none) | spnego.NegotiateOptions.use_ntlm
        return native(*a, **kw)

    spnego.client = ntlm
    lock = None
    try:
        ROOT.mkdir(parents=True, exist_ok=True)
        lock = (ROOT / 'worker.lock').open('a+b')
        lock.seek(0)
        try:
            msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
        except OSError:
            lock.close()
            raise RuntimeError('worker lock ocupado: ' + str(ROOT / 'worker.lock'))
        event('locked', pid=os.getpid())

        creds = json.loads(sys.stdin.read() or '{}')
        if not creds:
            cred_path = os.environ.get('NAS_CRED_FILE', r'C:\Users\puma_\.nas-cred.json')
            with open(cred_path, 'r', encoding='utf-8') as fh:
                creds = json.load(fh)
            event('creds_from_file', path=cred_path)
        smbclient.register_session('100.91.254.118', username=creds['username'], password=creds['password'],
                                   encrypt=True, auth_protocol='ntlm', connection_timeout=30)
        creds.clear()

        snapshot = json.loads(INVENTORY.read_text(encoding='utf-8'))
        video = snapshot['video']
        source = snapshot['input'] + '\\' + video['name']
        target_txt = snapshot['input'] + '\\' + video['name'][:-4] + '.txt'
        target_srt = snapshot['input'] + '\\' + video['name'][:-4] + '.srt'

        def source_stat(v):
            s = smbclient.stat(source)
            if s.st_size != v['bytes'] or abs(s.st_mtime_ns - v['mtime_ns']) > 2_000_000_000:
                raise RuntimeError('El material cambio en el NAS: ' + video['name'])

        def remote_verify(path, count, sha):
            if smbclient.stat(path).st_size != count:
                raise RuntimeError('Tamano distinto en el NAS: ' + path)
            with smbclient.open_file(path, mode='rb') as f:
                if digest(f) != sha:
                    raise RuntimeError('SHA256 distinto en el NAS: ' + path)

        state = json.loads(STATE.read_text(encoding='utf-8')) if STATE.exists() else {'items': {}}
        if smbclient.path.exists(target_txt) or smbclient.path.exists(target_srt):
            item = state['items'].get(video['name'])
            if item and item.get('status') == 'verified':
                remote_verify(target_txt, item['text_bytes'], item['text_sha256'])
                remote_verify(target_srt, item['srt_bytes'], item['srt_sha256'])
                event('already_verified', name=video['name'])
                return
            raise RuntimeError('Ya existe una salida sin registro; no la sobrescribo: ' + target_txt)

        source_stat(video)
        free = shutil.disk_usage('D:\\').free
        if free < video['bytes'] + 2 * 1024**3:
            raise RuntimeError('Sin espacio en D: para el staging')
        event('preflight_verified', name=video['name'], bytes=video['bytes'], free_bytes=free,
              gpu=subprocess.check_output([GPU, '--query-gpu=name,memory.free', '--format=csv,noheader'],
                                          text=True).strip())

        stage = ROOT / 'stage'
        stage.mkdir(exist_ok=True)
        local = stage / video['name']
        event('stage_start', name=video['name'], bytes=video['bytes'])
        copied = 0
        with smbclient.open_file(source, mode='rb') as inp, local.open('wb') as out:
            while chunk := inp.read(1048576):
                copied += len(chunk)
                if copied > video['bytes']:
                    raise RuntimeError('La fuente excede el inventario')
                out.write(chunk)
        assert copied == video['bytes'] and local.stat().st_size == video['bytes']
        with local.open('rb') as f:
            local_hash = digest(f)
        with smbclient.open_file(source, mode='rb') as f:
            assert digest(f) == local_hash, 'Hash fuente/staging distinto'
        source_stat(video)
        event('stage_verified', name=video['name'], source_sha256=local_hash)

        # El probe va sobre la copia local: un subproceso nativo no resuelve el share (sin sesion SMB),
        # el wrapper PowerShell si. Ver pitfall en el runbook.
        probed = subprocess.check_output([FFPROBE, '-v', 'error', '-show_entries', 'format=duration',
                                          '-of', 'default=nw=1:nk=1', str(local)], text=True).strip()
        event('probed', name=video['name'], ffprobe_duration=float(probed))

        package = BASE / 'venv' / 'Lib' / 'site-packages' / 'nvidia'
        for dll in [package / 'cublas' / 'bin', package / 'cudnn' / 'bin']:
            os.add_dll_directory(str(dll))
            os.environ['PATH'] = str(dll) + os.pathsep + os.environ['PATH']
        from faster_whisper import WhisperModel
        model = WhisperModel(str(BASE / 'model'), device='cuda', compute_type='int8_float16',
                             cpu_threads=2, num_workers=1, local_files_only=True)

        started = time.monotonic()
        language = snapshot['language']
        event('inference_start', name=video['name'], language=language, task='transcribe')
        segments, info = model.transcribe(str(local), language=language, task='transcribe', beam_size=5,
                                           vad_filter=True, condition_on_previous_text=True)
        rows = []
        last_report = started
        for s in segments:
            rows.append({'id': s.id, 'start': s.start, 'end': s.end, 'text': s.text.strip(),
                         'avg_logprob': s.avg_logprob, 'no_speech_prob': s.no_speech_prob})
            if time.monotonic() - last_report > 30:
                event('progress', name=video['name'], audio_seconds=round(s.end, 1), segments=len(rows))
                last_report = time.monotonic()
        elapsed = time.monotonic() - started
        assert rows, 'sin segmentos'
        assert info.duration > 0
        assert rows[-1]['end'] <= info.duration + 2
        text = '\n'.join(r['text'] for r in rows if r['text'])
        assert text.strip(), 'texto vacio'
        txt_data = (text + '\n').encode('utf-8')
        srt_data = build_srt([r for r in rows if r['text']])
        txt_hash = sha_bytes(txt_data)
        srt_hash = sha_bytes(srt_data)
        save(ROOT / (video['name'][:-4] + '.segments.json'),
             {'name': video['name'], 'language': info.language, 'task': 'transcribe',
              'duration': info.duration, 'duration_after_vad': info.duration_after_vad,
              'segment_count': len(rows), 'seconds': elapsed, 'source_sha256': local_hash,
              'txt_sha256': txt_hash, 'srt_sha256': srt_hash, 'segments': rows})
        item = {'name': video['name'], 'status': 'prepared', 'language': info.language,
                'duration': info.duration, 'duration_after_vad': info.duration_after_vad,
                'segment_count': len(rows), 'seconds': elapsed, 'source_sha256': local_hash,
                'text_bytes': len(txt_data), 'text_sha256': txt_hash,
                'srt_bytes': len(srt_data), 'srt_sha256': srt_hash,
                'destination_txt': target_txt, 'destination_srt': target_srt,
                'source_bytes': video['bytes'], 'source_mtime_ns': video['mtime_ns'],
                'ffprobe_duration': float(probed),
                'model': str(BASE / 'model'), 'device': 'cuda', 'compute_type': 'int8_float16'}
        state['items'][video['name']] = item
        save(STATE, state)

        for data, sha_value, target in ((txt_data, txt_hash, target_txt), (srt_data, srt_hash, target_srt)):
            temporary = target + '.' + uuid.uuid4().hex + '.tmp'
            with smbclient.open_file(temporary, mode='xb') as f:
                f.write(data)
            remote_verify(temporary, len(data), sha_value)
            smbclient.rename(temporary, target)
            remote_verify(target, len(data), sha_value)
        source_stat(video)
        item['status'] = 'verified'
        state['final'] = {'verified': 1, 'segments': len(rows), 'seconds': elapsed, 'time': time.time()}
        save(STATE, state)
        local.unlink()
        event('verified', name=video['name'], txt=target_txt, srt=target_srt,
              segments=len(rows), duration=info.duration, seconds=round(elapsed, 1),
              txt_bytes=len(txt_data), txt_sha256=txt_hash)
        event('finished', verified=1, segments=len(rows))
    finally:
        smbclient.reset_connection_cache()
        if lock is not None:
            lock.seek(0)
            try:
                msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)
            except OSError:
                pass
            lock.close()


if __name__ == '__main__':
    try:
        run()
    except Exception as exc:
        event('error', type=type(exc).__name__, message=str(exc))
        raise
