# Estado limpio del adb de la PC + limpieza de un emparejamiento colgado.
$adb = "C:\Users\puma_\platform-tools\adb.exe"
"--- devices antes ---"
& $adb devices
"--- reinicio el servidor adb (suelta cualquier intento colgado) ---"
& $adb kill-server 2>&1 | Out-Null
& $adb start-server 2>&1 | Out-Null
"--- devices despues ---"
& $adb devices
"--- registro del emparejador nuevo? ---"
"existe: " + (Test-Path "C:\Users\puma_\emparejar_log.txt")
if (Test-Path "C:\Users\puma_\emparejar_log.txt") { Get-Content "C:\Users\puma_\emparejar_log.txt" -Tail 15 }
