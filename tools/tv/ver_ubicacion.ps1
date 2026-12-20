# Mira la ubicacion de la casa (por la IP publica) y la zona de la tele.
"--- IP publica y ciudad segun la red de la casa ---"
try {
  $r = Invoke-RestMethod -Uri "https://ipinfo.io/json" -TimeoutSec 20
  "ip: " + $r.ip
  "ciudad: " + $r.city
  "region: " + $r.region
  "pais: " + $r.country
  "coords: " + $r.loc
  "zona: " + $r.timezone
} catch { "no se pudo consultar: " + $_.Exception.Message }
"--- zona horaria de la PC ---"
(Get-TimeZone).Id
"--- zona de la tele ---"
$adb = "C:\Users\puma_\platform-tools\adb.exe"
& $adb -s "192.168.0.6:44973" shell getprop persist.sys.timezone
& $adb -s "192.168.0.6:44973" shell date
