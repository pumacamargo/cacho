$ErrorActionPreference = 'Continue'
Add-Type -AssemblyName System.IO.Compression.FileSystem
$tmp = 'D:\tmp_verif_fcv2'
if (Test-Path 'D:\tmp_verif_fullcommercial_continuity_v2') { Remove-Item -LiteralPath 'D:\tmp_verif_fullcommercial_continuity_v2' -Recurse -Force -ErrorAction SilentlyContinue }
Copy-Item -LiteralPath 'P:\Tiktok\hamaca\vault\2026-12-23_fullcommercial_continuity_v2.zip' -Destination 'D:\tmp_verif_fcv2.zip' -Force
"hash_copia=" + (Get-FileHash -LiteralPath 'D:\tmp_verif_fcv2.zip' -Algorithm SHA256).Hash
$z = [System.IO.Compression.ZipFile]::OpenRead('D:\tmp_verif_fcv2.zip')
"entradas_zip=" + $z.Entries.Count
$bytes = 0; foreach ($e in $z.Entries) { $bytes += $e.Length }
"bytes_zip=" + $bytes
$longas = ($z.Entries | Where-Object { $_.FullName.Length -gt 240 }).Count
"entradas_mas_de_240_chars=" + $longas
$z.Dispose()
Remove-Item -LiteralPath 'D:\tmp_verif_fcv2.zip' -Force
