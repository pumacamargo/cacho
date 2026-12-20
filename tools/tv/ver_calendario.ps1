# Lee el registro del calendario y saca una foto de lo que hay ahora en la tele.
$adb = "C:\Users\puma_\platform-tools\adb.exe"
$serial = "192.168.0.6:44973"

"--- registro de Poner-calendario ---"
if (Test-Path "C:\Users\puma_\calendario_log.txt") {
  Get-Content "C:\Users\puma_\calendario_log.txt" -Encoding Unicode | Where-Object { $_ -and $_.Trim() -ne "" } | Select-Object -Last 20
} else { "todavia no hay registro de ese script" }

"--- estado de la tele ---"
& $adb devices | Select-String "192.168.0.6"
"-------"
& $adb -s $serial shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME

"--- captura de pantalla ---"
& $adb -s $serial shell screencap -p /sdcard/launcher_cal.png
& $adb -s $serial pull /sdcard/launcher_cal.png "C:\Users\puma_\launcher_cal.png" | Select-Object -Last 1
"tamano captura: " + (Get-Item "C:\Users\puma_\launcher_cal.png" -ErrorAction SilentlyContinue).Length
