$ErrorActionPreference = 'Stop'
$src = 'P:\Tiktok\hamaca\vault\2026-12-23_fullcommercial_continuity_v2.zip'
$tmp = 'D:\tmp_verif_fullcommercial_continuity_v2'
if (Test-Path $tmp) { Remove-Item -LiteralPath $tmp -Recurse -Force }
Expand-Archive -LiteralPath $src -DestinationPath $tmp -Force
"extraidos=" + (Get-ChildItem -LiteralPath $tmp -Recurse -File).Count
"bytes=" + ((Get-ChildItem -LiteralPath $tmp -Recurse -File | Measure-Object -Property Length -Sum).Sum)
Remove-Item -LiteralPath $tmp -Recurse -Force
"tmp_borrado=" + (-not (Test-Path $tmp))
