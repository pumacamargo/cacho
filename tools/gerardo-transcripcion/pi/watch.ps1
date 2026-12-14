$ErrorActionPreference = 'SilentlyContinue'
$n = @(Get-CimInstance Win32_Process -Filter "Name='python.exe'" |
       Where-Object { $_.CommandLine -like '*gerardo-pi*' }).Count
$ver = 0
$final = 'murio sin cerrar (sin evento final)'
$sp = 'D:\staging\gerardo-pi\state.json'
if (Test-Path $sp) {
    try {
        $st = Get-Content $sp -Raw | ConvertFrom-Json
        $ver = @($st.items.PSObject.Properties | Where-Object { $_.Value.status -eq 'verified' }).Count
        if ($st.final) { $final = 'cerro: ' + $st.final.done + ' hechas, ' + $st.final.skipped + ' saltadas' }
    } catch {}
}
$ep = 'D:\staging\gerardo-pi\events.jsonl'
if (Test-Path $ep) {
    foreach ($ln in (Get-Content $ep -Tail 40)) {
        try { $e = $ln | ConvertFrom-Json } catch { continue }
        if ($e.kind -eq 'error') { $final = 'ERROR ' + $e.type + ': ' + $e.message }
        elseif ($e.kind -eq 'finished') { $final = 'finished: ' + $e.done + ' hechas, ' + $e.skipped + ' saltadas' }
    }
}
[pscustomobject]@{ alive = $n; verified = $ver; final = $final } | ConvertTo-Json -Compress
