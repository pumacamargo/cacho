# Verifica a quien estamos conectados e instala el launcher SOLO en la tele (conexion IP:puerto).
$adb = "C:\Users\puma_\platform-tools\adb.exe"
"--- todos los dispositivos adb ---"
& $adb devices -l

$serial = (& $adb devices | Select-String -Pattern "device$" | ForEach-Object { ($_.ToString() -split "\s+")[0] } | Where-Object { $_ -match ":" } | Select-Object -First 1)
if (-not $serial) { "ERROR: no hay dispositivo por IP:puerto (la tele). Abortado."; Read-Host "Enter para cerrar"; exit 1 }
"serial elegido (solo IP:puerto = la tele): $serial"

"--- identidad del dispositivo ---"
"modelo:       " + (& $adb -s $serial shell getprop ro.product.model).Trim()
"fabricante:   " + (& $adb -s $serial shell getprop ro.product.manufacturer).Trim()
"android:      " + (& $adb -s $serial shell getprop ro.build.version.release).Trim()
"nombre clave: " + (& $adb -s $serial shell getprop ro.product.device).Trim()
"launcher actual: " + (& $adb -s $serial shell cmd package resolve-activity --brief -a android.intent.action.MAIN -c android.intent.category.HOME).Trim()

"--- instalando el launcher ---"
& $adb -s $serial install -r "C:\Users\puma_\SimpleTVLauncher-1.3.1.apk"
"--- version instalada ---"
& $adb -s $serial shell dumpsys package tld.my.simpletv | Select-String "versionName"
