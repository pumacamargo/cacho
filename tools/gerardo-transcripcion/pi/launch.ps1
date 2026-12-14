$ErrorActionPreference = 'Continue'
Get-CimInstance Win32_Process -Filter "Name='python.exe'" |
    Where-Object { $_.CommandLine -like '*gerardo-pi\runner.py*' } |
    ForEach-Object { Write-Output ("killing PID " + $_.ProcessId); Stop-Process -Id $_.ProcessId -Force }
Start-Sleep -Seconds 2
$cmd = 'cmd.exe /c ""D:\staging\hermes-transcription\venv\Scripts\python.exe" "D:\staging\gerardo-pi\runner.py" 1> "D:\staging\gerardo-pi\stdout.log" 2> "D:\staging\gerardo-pi\stderr.log""'
$r = Invoke-CimMethod -ClassName Win32_Process -MethodName Create -Arguments @{ CommandLine = $cmd }
Write-Output ("ReturnValue=" + $r.ReturnValue + " PID=" + $r.ProcessId)
