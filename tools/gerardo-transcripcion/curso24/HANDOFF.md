# Spanish course job — COMPLETED 3/3

Only the three exact entries frozen in `/root/.hermes/cache/scratch/course-pc-transcription/inventory.json` were processed. No expansion/discovery of later arrivals. Exact sibling NAS destination: `\\100.91.254.118\Projects\Tiktok\Learning\gerardoSantiago_course\transcripts`.

Windows workspace: `D:\staging\hermes-transcription-course` (`runner.py`, `inventory.json`, `manifest.json`, `events.jsonl`, three `*.segments.json`, empty `stage`). Original venv/model reused from `D:\staging\hermes-transcription` without installing dependencies. Original runner/launcher hashes checked identical to mirror before/after. Actual nonblocking kernel lock on original `worker.lock` held for each worker run, plus separate course lock; lockfiles never deleted.

Engine: faster-whisper multilingual small, CUDA/int8_float16, cpu_threads=2, num_workers=1, Spanish language=es/task=transcribe, beam_size=5, VAD enabled. All segments generators exhausted. Samples from beginning/end of all three are plausible Spanish course content; no claim of human transcription accuracy. Last recognized endpoints fall within 3.65s, 0.45s, 2.13s of each audio duration.

Outputs (all UTF-8, NAS readback size/SHA256 independently verified from VPS; source media NEVER opened on VPS):

- `05ManualDelCreador_01OrganizaTuTrabajo.txt`: 49313 bytes; SHA256 `8f2b399def8decc4e8401d6c90b3562d127e7e81a3d021701ec605583a6e0a80`; duration 3775.5093125s, 538 segments, last endpoint 3771.86s.
- `05ManualDelCreador_02ManualParaCreadoresDeContenido.txt`: 35068 bytes; SHA256 `429caa46cf037b4dec51d44959145bf4d531b1c76cd2d7ee9cbafc9b0324ebe2`; duration 2782.6133125s, 950 segments, last endpoint 2782.17s.
- `05ManualDelCreador_03EstrategiaParaGanerEnTiktok.txt`: 19939 bytes; SHA256 `462fa567e141fbb35a44d9446ae0060c6d11939e77cba30428c137715d875429`; duration 1494.5066875s, 495 segments, last endpoint 1492.38s. Literal Ganer preserved.

Final checks: all 17 prior TXT hashes/byte counts match frozen snapshot; all three source bytes/mtime_ns unchanged. Windows stage empty. Final process inspection found only the diagnostic Python pair, no runner. Publication used exclusive unique temporary files and SMB no-replace rename, exact destination readback before verified status. Only authorized new TXT were written on NAS. No HTML, category MDs, creator reports, Cacho, original media or preexisting TXT touched.

Execution caveat honestly recorded: initial foreground terminal call requested timeout=600 but tool bridge timed out at 420 seconds, severing SSH supervision during third inference. Original worker subsequently logged OSError [Errno 22] on stdout. First two outputs already verified and were preserved. After observing that real failure, resumed through supervised background local process proc_387031ad7b54 with completion notification, foreground SSH kept open; first two were hash-verified/skipped and only third rerun. Actual terminal process completed exit 0, `WINDOWS_SSH_WORKER_EXIT=0`; final event `finished` selected=3, verified=3, preserved=17, sources_unchanged=3. Do not relaunch; all outputs complete.

VPS evidence (metadata/log/code only):
- `/root/.hermes/profiles/developer/workspace/course-transcription/worker-stdout.log` — includes successful terminal exit.
- `/root/.hermes/profiles/developer/workspace/course-transcription/windows-final-evidence.json` — exact final Windows manifest/events/process and stage inspection.
- `/root/.hermes/profiles/developer/workspace/course-transcription/verification.json` — independent NAS verifier results, text beginning/end samples.
- `/root/.hermes/profiles/developer/workspace/course-transcription/verify.py` — independent read-only NAS verification code (source stat only).

Successful supervisor command: `python3 /root/.hermes/profiles/developer/workspace/course-transcription/launch-vps.py --batch`. Do not execute again unless explicitly requested. Credentials loaded O_NOFOLLOW + regular-file/owner/perms validation, transmitted solely in encrypted pinned SSH stdin; never written to disk/args/logs. All Windows Python commands used -X utf8. No paid APIs, installations, driver/service changes or restarts.
