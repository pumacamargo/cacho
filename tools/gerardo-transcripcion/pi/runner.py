"""Transcribe TODO lo que falta del curso Gerardo Santiago en la PC con GPU.

Lee de pi_videos\\ del NAS, escribe en transcripcion_pi\\ del NAS.
Cubre: 05ManualDelCreador (5), 06ElCreadorTop (2) y SesionesGrabadas (38).
Resumible: si el .txt destino existe y su hash coincide con el estado, se salta.
"""
import hashlib
import json
import msvcrt
import os
import shutil
import subprocess
import sys
import time
import uuid
from pathlib import Path

import smbclient  # a nivel de módulo: `remote_verify()` es una función de módulo y usa el global

ROOT = Path(r'D:\staging\gerardo-pi')
BASE = Path(r'D:\staging\hermes-transcription')
STATE = ROOT / 'state.json'
EVENTS = ROOT / 'events.jsonl'
STAGE = ROOT / 'stage'
GPU = r'C:\Windows\system32\nvidia-smi.exe'

NAS = r'\\100.91.254.118\Projects\Tiktok\Learning\gerardoSantiago_course'
SRC_ROOT = NAS + r'\pi_videos'
DST_ROOT = NAS + r'\transcripcion_pi'

# (subcarpeta, [nombres .mp4])  ->  destino .txt = DST_ROOT\<sub>\<nombre>.txt
GROUPS = {
    '05ManualDelCreador': [
        '01OrganizaTuTrabajo.mp4',
        '02ManualParaCreadoresDeContenido.mp4',
        '03EstrategiaParaGanerEnTiktok.mp4',
        '04ComoEvitarYApelarInfracciones.mp4',
        '05ComoIngresarTuRFC.mp4',
    ],
    '06ElCreadorTop': [
        '01ConvierteteEnUnCreadorTop.mp4',
        '02Masterclass.mp4',
    ],
    'SesionesGrabadas': None,  # se enumeran del NAS
}


def event(kind, **kw):
    line = json.dumps(dict(time=time.time(), kind=kind, **kw), ensure_ascii=False)
    with EVENTS.open('a', encoding='utf-8') as f:
        f.write(line + '\n')
    print(line, flush=True)


def digest_stream(stream):
    h = hashlib.sha256()
    for chunk in iter(lambda: stream.read(1048576), b''):
        h.update(chunk)
    return h.hexdigest()


def save(path, value):
    tmp = path.with_name(path.name + '.' + uuid.uuid4().hex + '.tmp')
    tmp.write_text(json.dumps(value, ensure_ascii=False, indent=2), encoding='utf-8')
    os.replace(tmp, path)


def load_state():
    if STATE.exists():
        try:
            return json.loads(STATE.read_text(encoding='utf-8'))
        except Exception:
            pass
    return {'items': {}}


def remote_verify(path, count, sha):
    st = smbclient.stat(path)
    if st.st_size != count:
        raise RuntimeError('NAS byte count mismatch: ' + path)
    with smbclient.open_file(path, mode='rb') as f:
        if digest_stream(f) != sha:
            raise RuntimeError('NAS SHA256 mismatch: ' + path)


def run():
    ROOT.mkdir(parents=True, exist_ok=True)
    STAGE.mkdir(exist_ok=True)
    lock = (ROOT / 'worker.lock').open('a+b')
    lock.seek(0)
    try:
        msvcrt.locking(lock.fileno(), msvcrt.LK_NBLCK, 1)
    except OSError:
        lock.close()
        raise RuntimeError('worker lock occupied')

    import spnego
    native = spnego.client
    def ntlm(*a, **kw):
        kw['options'] = kw.get('options', spnego.NegotiateOptions.none) | spnego.NegotiateOptions.use_ntlm
        return native(*a, **kw)
    spnego.client = ntlm

    try:
        creds_path = sys.argv[1] if len(sys.argv) > 1 else r'C:\Users\puma_\.gerardo-nas-cred.json'
        with open(creds_path, encoding='utf-8') as fh:
            creds = json.load(fh)
        smbclient.register_session('100.91.254.118', username=creds['username'], password=creds['password'],
                                   encrypt=True, auth_protocol='ntlm', connection_timeout=30)
        creds.clear()

        # Armar la lista de trabajo
        work = []  # (sub, name, src, dst)
        for sub, names in GROUPS.items():
            if names is None:
                names = sorted(e.name for e in smbclient.scandir(SRC_ROOT + '\\' + sub) if not e.is_dir())
            for name in names:
                src = SRC_ROOT + '\\' + sub + '\\' + name
                dst = DST_ROOT + '\\' + sub + '\\' + name[:-4] + '.txt'
                work.append((sub, name, src, dst))

        state = load_state()
        event('plan', total=len(work),
              existing=[k for k, v in state['items'].items() if v.get('status') == 'verified'])

        # Preflight: crear subcarpetas destino que falten
        for sub in GROUPS:
            d = DST_ROOT + '\\' + sub
            if not smbclient.path.exists(d):
                try:
                    smbclient.mkdir(d)
                    event('mkdir', dir=d)
                except Exception as exc:
                    event('mkdir_skip', dir=d, message=str(exc))

        model = None
        dll_handles = []
        done = 0
        skipped = 0
        for sub, name, src, dst in work:
            item = state['items'].get(sub + '/' + name, {})
            src_stat = smbclient.stat(src)
            src_bytes = src_stat.st_size
            if smbclient.path.exists(dst) and item.get('status') == 'verified':
                try:
                    remote_verify(dst, item['text_bytes'], item['text_sha256'])
                    skipped += 1
                    event('resume_skip', sub=sub, name=name)
                    continue
                except Exception as exc:
                    event('resume_reverify_failed', sub=sub, name=name, message=str(exc))
            if smbclient.path.exists(dst) and item.get('status') != 'verified':
                # Existe pero no es nuestro: no sobrescribir
                event('skip_foreign_output', sub=sub, name=name, dst=dst)
                skipped += 1
                continue

            free = shutil.disk_usage('D:\\').free
            if free < src_bytes + 3 * 1024**3:
                raise RuntimeError('Insuficiente espacio en D: (%d bytes libres)' % free)

            local = STAGE / name
            event('stage_start', sub=sub, name=name, bytes=src_bytes)
            copied = 0
            with smbclient.open_file(src, mode='rb') as inp, local.open('wb') as out:
                while True:
                    chunk = inp.read(4194304)
                    if not chunk:
                        break
                    copied += len(chunk)
                    out.write(chunk)
            assert copied == src_bytes and local.stat().st_size == src_bytes, 'stage size mismatch'
            event('stage_verified', sub=sub, name=name)

            if model is None:
                package = BASE / 'venv' / 'Lib' / 'site-packages' / 'nvidia'
                for dll in [package / 'cublas' / 'bin', package / 'cudnn' / 'bin']:
                    dll_handles.append(os.add_dll_directory(str(dll)))
                    os.environ['PATH'] = str(dll) + os.pathsep + os.environ['PATH']
                from faster_whisper import WhisperModel
                model = WhisperModel(str(BASE / 'model'), device='cuda', compute_type='int8_float16',
                                     cpu_threads=2, num_workers=1, local_files_only=True)

            started = time.monotonic()
            event('inference_start', sub=sub, name=name)
            segments, info = model.transcribe(str(local), language='es', task='transcribe', beam_size=5,
                                              vad_filter=True, condition_on_previous_text=True)
            texts = []
            last = started
            for s in segments:
                t = s.text.strip()
                if t:
                    texts.append(t)
                if time.monotonic() - last > 120:
                    event('progress', sub=sub, name=name, audio_seconds=round(s.end, 1), segments=len(texts))
                    last = time.monotonic()
            elapsed = time.monotonic() - started
            assert texts and info.language == 'es', 'transcripcion vacia'
            text = ' '.join(texts) + '\n'
            data = text.encode('utf-8')
            text_hash = hashlib.sha256(data).hexdigest()

            tmp = dst + '.' + uuid.uuid4().hex + '.tmp'
            with smbclient.open_file(tmp, mode='xb') as f:
                f.write(data)
            remote_verify(tmp, len(data), text_hash)
            smbclient.rename(tmp, dst)
            remote_verify(dst, len(data), text_hash)

            state['items'][sub + '/' + name] = {
                'sub': sub, 'name': name, 'status': 'verified', 'dst': dst,
                'source_bytes': src_bytes, 'text_bytes': len(data), 'text_sha256': text_hash,
                'duration': info.duration, 'segments': len(texts), 'seconds': round(elapsed, 1),
            }
            save(STATE, state)
            try:
                local.unlink()
            except OSError:
                pass
            done += 1
            event('verified', sub=sub, name=name, text_bytes=len(data), text_sha256=text_hash,
                  duration=round(info.duration, 1), segments=len(texts), seconds=round(elapsed, 1))

        state['final'] = {'total': len(work), 'done': done, 'skipped': skipped, 'time': time.time()}
        save(STATE, state)
        event('finished', total=len(work), done=done, skipped=skipped)
    finally:
        try:
            smbclient.reset_connection_cache()
        except Exception:
            pass
        for h in []:
            pass
        lock.seek(0)
        msvcrt.locking(lock.fileno(), msvcrt.LK_UNLCK, 1)
        lock.close()


if __name__ == '__main__':
    try:
        run()
    except Exception as exc:
        try:
            event('error', type=type(exc).__name__, message=str(exc))
        except Exception:
            pass
        raise
