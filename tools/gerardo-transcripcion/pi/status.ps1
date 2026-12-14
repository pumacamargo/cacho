Write-Output "--- python procs ---"
Get-CimInstance Win32_Process -Filter "Name='python.exe'" |
    Where-Object { $_.CommandLine -like '*gerardo-pi*' } |
    Select-Object ProcessId, CreationDate | Format-Table -AutoSize | Out-String
Write-Output "--- events tail ---"
if (Test-Path D:\staging\gerardo-pi\events.jsonl) { Get-Content D:\staging\gerardo-pi\events.jsonl -Tail 12 }
Write-Output "--- stderr tail ---"
Get-Content D:\staging\gerardo-pi\stderr.log -Tail 20 -ErrorAction SilentlyContinue
Write-Output "--- gpu ---"
nvidia-smi --query-gpu=utilization.gpu,memory.used --format=csv,noheader
