# Empareja esta PC con la tele (Google TV). Version directa: usa el puerto que muestra la tele, sin escanear antes.
# Los dos datos se teclean aqui y no salen de esta ventana.
$ErrorActionPreference = 'Continue'
$adb = "C:\Users\puma_\platform-tools\adb.exe"
$ip  = "192.168.0.6"

if (-not (Test-Path $adb)) { Write-Host "Falta adb en $adb" -ForegroundColor Red; Read-Host "Enter para cerrar"; exit 1 }

Write-Host "== Emparejar la tele ==" -ForegroundColor Cyan
Write-Host ""
Write-Host "EN LA TELE: Ajustes > Sistema > Opciones de desarrollador > Depuracion inalambrica" -ForegroundColor Yellow
Write-Host "            abre 'Emparejar dispositivo con codigo' y DEJALA ASI (con el codigo a la vista)." -ForegroundColor Yellow
Write-Host ""

$linea = Read-Host "Copia aqui la linea que muestra la tele (tipo 192.168.0.6:3779) y pulsa Enter"
if ([string]::IsNullOrWhiteSpace($linea)) { Write-Host "Sin datos, no hago nada." -ForegroundColor Red; Read-Host "Enter para cerrar"; exit 1 }

$puertos = [regex]::Matches($linea, '\d{2,5}') | ForEach-Object { $_.Value }
$puertoEmparejar = $null
foreach ($p in $puertos) { if ([int]$p -ge 1000 -and [int]$p -le 65535) { $puertoEmparejar = $p } }
if (-not $puertoEmparejar) { Write-Host "No encontre un puerto en lo que escribiste. Vuelve a correrlo." -ForegroundColor Red; Read-Host "Enter para cerrar"; exit 1 }
$ipTel = "192.168.0.6"
foreach ($p in $puertos) { if ($p -match '^\d+\.\d+\.\d+\.\d+$') { $ipTel = $p } }
Write-Host ("  -> emparejar en {0}:{1}" -f $ipTel, $puertoEmparejar) -ForegroundColor Green

$codigo = Read-Host "Ahora escribe el codigo de 6 digitos que muestra la tele"
if ([string]::IsNullOrWhiteSpace($codigo)) { Write-Host "Sin codigo, no hago nada." -ForegroundColor Red; Read-Host "Enter para cerrar"; exit 1 }

Write-Host "Paso 1: emparejando (esto es inmediato)..." -ForegroundColor Yellow
$emparejado = $false
for ($intento = 1; $intento -le 2; $intento++) {
  $r = & $adb pair "$ipTel`:$puertoEmparejar" $codigo 2>&1
  Write-Host ("  intento {0}: {1}" -f $intento, ($r -join ' '))
  if ($r -match 'Successfully paired') { $emparejado = $true; break }
  if ($intento -eq 1) {
    Write-Host "  No emparejo. En la tele: cierra ese dialogo y vuelve a abrirlo para tener un CODIGO NUEVO." -ForegroundColor DarkYellow
    $codigo = Read-Host "  Escribe el codigo nuevo (y copia tambien el puerto si cambio: Enter para dejarlo igual)"
    if ($codigo -match ':') {
      $partes = [regex]::Matches($codigo, '\d{2,5}') | ForEach-Object { $_.Value }
      foreach ($p in $partes) { if ([int]$p -ge 1000 -and [int]$p -le 65535) { $puertoEmparejar = $p } }
      $codigo = Read-Host "  Y ahora el codigo de 6 digitos"
    }
  }
}
if (-not $emparejado) { Write-Host "No pude emparejar. Prueba de nuevo con un codigo recien generado." -ForegroundColor Red; Read-Host "Enter para cerrar"; exit 1 }

Write-Host "Paso 2: buscando el puerto de conexion (unos 50 segundos)..." -ForegroundColor Yellow
$encontrados = New-Object System.Collections.Generic.List[int]
$lote = 200
for ($ini = 30000; $ini -le 50000; $ini += $lote) {
  $clientes = @()
  for ($p = $ini; $p -lt $ini + $lote -and $p -le 50000; $p++) {
    $c = New-Object System.Net.Sockets.TcpClient
    try { [void]$c.ConnectAsync($ipTel, $p) } catch {}
    $clientes += [PSCustomObject]@{ Puerto = $p; Cliente = $c }
  }
  Start-Sleep -Milliseconds 400
  foreach ($x in $clientes) { if ($x.Cliente.Connected) { $encontrados.Add($x.Puerto) }; try { $x.Cliente.Close() } catch {} }
}
Write-Host ("  puertos abiertos: " + ($encontrados -join ", ")) -ForegroundColor Green

Write-Host "Paso 3: conectando..." -ForegroundColor Yellow
$conectado = $null
foreach ($p in $encontrados) {
  & $adb connect "$ipTel`:$p" 2>&1 | Out-Null
  Start-Sleep -Milliseconds 800
  $estado = (& $adb devices) -join "`n"
  if ($estado -match [regex]::Escape("$ipTel`:$p`tdevice")) { $conectado = $p; break }
}
Write-Host ""
& $adb devices
if ($conectado) { Write-Host "LISTO: tele conectada en el puerto $conectado." -ForegroundColor Green }
else { Write-Host "Se emparejo pero no quedo 'device'. Deja la ventana abierta y avisa." -ForegroundColor Red }
Read-Host "Enter para cerrar"
