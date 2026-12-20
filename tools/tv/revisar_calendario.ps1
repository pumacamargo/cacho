# Despierta la tele, abre el launcher y captura hoy + la vista del mes (donde salen puntos en los dias con eventos).
$adb = "C:\Users\puma_\platform-tools\adb.exe"
$serial = "192.168.0.6:44973"

"--- despierto la pantalla ---"
& $adb -s $serial shell input keyevent 224
Start-Sleep -Seconds 3
"estado: " + ((& $adb -s $serial shell dumpsys power | Select-String "mWakefulness=" | Select-Object -First 1).ToString().Trim())

"--- abro el launcher ---"
& $adb -s $serial shell am start -n "tld.my.simpletv/.MainActivity" | Out-Null
Start-Sleep -Seconds 8
& $adb -s $serial shell screencap -p /sdcard/hoy.png
& $adb -s $serial pull /sdcard/hoy.png "C:\Users\puma_\tele_hoy.png" | Select-Object -Last 1

"--- vista del mes (flecha arriba sobre el calendario) ---"
& $adb -s $serial shell input keyevent 19
Start-Sleep -Seconds 4
& $adb -s $serial shell screencap -p /sdcard/mes.png
& $adb -s $serial pull /sdcard/mes.png "C:\Users\puma_\tele_mes.png" | Select-Object -Last 1
"tamanos: hoy=" + (Get-Item "C:\Users\puma_\tele_hoy.png").Length + " mes=" + (Get-Item "C:\Users\puma_\tele_mes.png").Length
