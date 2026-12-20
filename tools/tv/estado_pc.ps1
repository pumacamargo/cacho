# Estado del adb en la PC: a ver si la tele quedo emparejada y conectada.
$adb = "C:\Users\puma_\platform-tools\adb.exe"
"--- adb devices ---"
& $adb devices -l
"--- existe el registro? ---"
Test-Path "C:\Users\puma_\emparejar_log.txt"
"--- procesos de la ventana ---"
Get-Process powershell, cmd -ErrorAction SilentlyContinue | Select-Object Id, ProcessName, StartTime | Format-Table -AutoSize | Out-String
