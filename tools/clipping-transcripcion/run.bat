@echo off
cd /d D:\staging\hermes-transcription-clipping
set NAS_CRED_FILE=C:\Users\puma_\.nas-cred.json
"D:\staging\hermes-transcription\venv\Scripts\python.exe" runner_clipping.py < "%NAS_CRED_FILE%" > stdout.log 2> stderr.log
