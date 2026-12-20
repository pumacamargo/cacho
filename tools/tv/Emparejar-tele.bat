@echo off
title Emparejar la tele
set LOG=C:\Users\puma_\emparejar_log.txt
echo [inicio] > "%LOG%"
powershell -NoProfile -ExecutionPolicy Bypass -File "C:\Users\puma_\emparejar_tele.ps1" 2>&1 | powershell -NoProfile -Command "$input | Tee-Object -FilePath 'C:\Users\puma_\emparejar_log.txt' -Append"
echo [fin] >> "%LOG%"
