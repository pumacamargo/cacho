@echo off
title Poner el calendario en la tele
set LOG=C:\Users\puma_\calendario_log.txt
echo [inicio] > "%LOG%"
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\puma_\poner_calendario.ps1" 2>&1 | powershell -NoProfile -Command "$input | Tee-Object -FilePath 'C:\Users\puma_\calendario_log.txt' -Append"
echo [fin] >> "%LOG%"
