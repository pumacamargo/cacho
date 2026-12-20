# Pega en el launcher la direccion iCal del calendario. La URL se teclea aqui y no sale de esta ventana.
$ErrorActionPreference = 'Continue'
$adb = "C:\Users\puma_\platform-tools\adb.exe"
$serial = "192.168.0.6:44973"

"== Poner el calendario en la pantalla de la tele =="
"En Google Calendar (web): Configuracion > el calendario > 'Integrar el calendario' > 'Direccion secreta en formato iCal'."
""
$url = Read-Host "Pega aqui esa direccion (termina en /basic.ics) y pulsa Enter"
if ([string]::IsNullOrWhiteSpace($url)) { "Sin direccion, no hago nada."; Read-Host "Enter para cerrar"; exit 1 }
if ($url -notmatch 'basic\.ics') { "Eso no parece una direccion iCal (deberia terminar en /basic.ics). Puedes repetirlo."; Read-Host "Enter para cerrar"; exit 1 }

"--- comprobando la conexion con la tele ---"
$dev = (& $adb devices) -join "`n"
if ($dev -notmatch [regex]::Escape($serial)) { "La tele no esta conectada ahora mismo. Corre primero Emparejar-tele.bat."; Read-Host "Enter para cerrar"; exit 1 }
"conectada: $serial"

"--- pasandole el calendario al launcher ---"
& $adb -s $serial shell am start -n "tld.my.simpletv/.MainActivity" --esa calendars "$url"
Start-Sleep -Seconds 3
"--- el launcher quedo como inicio? ---"
& $adb -s $serial shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME
"LISTO. Mira la tele: deberia aparecer tu calendario."
Read-Host "Enter para cerrar"
