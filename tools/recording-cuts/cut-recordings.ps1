<#
.SYNOPSIS
Portable ffmpeg runner. No admin, PATH edits, Python or global installation.
.EXAMPLE
.\cut-recordings.ps1 -Setup
.EXAMPLE
.\cut-recordings.ps1 -Plan .\plan.json
#>
[CmdletBinding()]
param([switch]$Setup, [string]$Plan, [string]$ToolRoot = "$env:LOCALAPPDATA\Arturo\ffmpeg-portable")
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
if ($Setup) {
    if (Test-Path $ToolRoot) { throw "Destination exists: $ToolRoot" }
    $stage = "$ToolRoot.staging"
    if (Test-Path $stage) { throw "Staging exists: $stage" }
    New-Item -ItemType Directory -Path $stage | Out-Null
    $url = 'https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip'
    Invoke-WebRequest -UseBasicParsing $url -OutFile "$stage\ffmpeg.zip"
    $published = ((Invoke-WebRequest -UseBasicParsing "$url.sha256").Content | Out-String).Trim().Split(' ')[0]
    $actual = (Get-FileHash "$stage\ffmpeg.zip" -Algorithm SHA256).Hash
    if ($published -notmatch '^[a-fA-F0-9]{64}$' -or $published -ine $actual) { throw 'SHA256 mismatch' }
    Expand-Archive "$stage\ffmpeg.zip" "$stage\expanded"
    $bin = @(Get-ChildItem "$stage\expanded" -Recurse -Filter ffmpeg.exe)
    if ($bin.Count -ne 1) { throw 'Ambiguous ffmpeg archive' }
    $root = $bin[0].Directory.Parent.FullName
    if (-not (Test-Path "$root\bin\ffprobe.exe")) { throw 'ffprobe missing' }
    @{url=$url; sha256=$actual; archiveBytes=(Get-Item "$stage\ffmpeg.zip").Length} | ConvertTo-Json | Set-Content "$root\download.json"
    Move-Item $root $ToolRoot
    # Only delete our newly created download staging, never user directories.
    Remove-Item $stage -Recurse -Force
    & "$ToolRoot\bin\ffmpeg.exe" -version
    if ($LASTEXITCODE -ne 0) { throw 'ffmpeg smoke test failed' }
    Write-Output "OK portable $ToolRoot sha256=$actual"
}
if (-not $Plan) { if ($Setup) { exit 0 }; throw 'Specify -Plan or -Setup; Get-Help ./cut-recordings.ps1 -Full' }
$ffmpeg = "$ToolRoot\bin\ffmpeg.exe"
$ffprobe = "$ToolRoot\bin\ffprobe.exe"
foreach ($exe in @($ffmpeg,$ffprobe)) { if (-not (Test-Path $exe)) { throw "Missing $exe; run -Setup explicitly" } }
function Probe([string]$Path) {
    $text = & $ffprobe -v error -show_streams -show_format -of json $Path
    if ($LASTEXITCODE -ne 0) { throw "ffprobe failed: $Path" }
    return ($text | Out-String | ConvertFrom-Json)
}
function Geometry($p) {
    $v = @($p.streams | Where-Object codec_type -eq video)[0]
    if (-not $v) { throw 'Missing video' }
    $rotation = 0
    if ($v.tags.rotate) { $rotation = [double]$v.tags.rotate }
    foreach ($s in $v.side_data_list) { if ($null -ne $s.rotation) { $rotation = [double]$s.rotation } }
    if ([math]::Round($rotation) % 180 -ne 0) { return "$($v.height)x$($v.width)" }
    return "$($v.width)x$($v.height)"
}
$p = Get-Content -Raw -LiteralPath $Plan | ConvertFrom-Json
if ($p.schema -ne 1 -or @($p.jobs).Count -eq 0) { throw 'Invalid plan' }
$prepared = @()
foreach ($j in $p.jobs) {
    # Native processes cannot resolve a session-local PowerShell PSDrive.
    # Convert P: paths into their authenticated UNC equivalent, without copying media.
    $j.input = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($j.input)
    $j.output = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($j.output)
    foreach ($path in @($j.output, "$($j.output).jpg", "$($j.output).probe.json")) {
        if (Test-Path -LiteralPath $path) { throw "Destination exists: $path" }
    }
    $src = Probe $j.input
    if ($j.start -lt 0 -or $j.duration -le 0 -or $j.start + $j.duration -gt [double]$src.format.duration + 0.02) { throw "Invalid range/source too short: $($j.name)" }
    $prepared += @{job=$j; geometry=(Geometry $src)}
}
foreach ($item in $prepared) {
    $j = $item.job
    New-Item -ItemType Directory -Force -Path (Split-Path $j.output) | Out-Null
    $cmd = @('-v','error','-nostdin','-n','-ss',([string]$j.start),'-i',$j.input,'-t',([string]$j.duration),'-map','0:v:0','-map','0:a:0?')
    if ($j.mode -eq 'copy') { $cmd += @('-c','copy','-avoid_negative_ts','make_zero') }
    elseif ($j.mode -eq 'exact') { $cmd += @('-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','-threads','2','-c:a','aac','-b:a','192k','-metadata:s:v:0','rotate=0') }
    else { throw 'Unknown mode' }
    $cmd += @('-movflags','+faststart',$j.output)
    if ($j.mode -eq 'copy') { Write-Output 'WARNING copy: keyframe-approximate start/end; use exact for editing accuracy' }
    Write-Output ('COMMAND ' + ($cmd | ConvertTo-Json -Compress))
    & $ffmpeg @cmd
    if ($LASTEXITCODE -ne 0) { throw "Cut failed: $($j.output); partial output retained for inspection" }
    $result = Probe $j.output
    if ((Geometry $result) -ne $item.geometry) { throw 'Orientation mismatch' }
    & $ffmpeg -v error -nostdin -n -i $j.output -frames:v 1 -threads 1 "$($j.output).jpg"
    if ($LASTEXITCODE -ne 0) { throw 'Frame extraction failed' }
    $frame = Probe "$($j.output).jpg"
    if ((Geometry $frame) -ne $item.geometry) { throw 'Frame geometry mismatch' }
    if ($j.mode -eq 'exact' -and [math]::Abs([double]$result.format.duration - $j.duration) -gt 0.15) { throw 'Duration mismatch' }
    @{job=$j;video=$result;frame=$frame} | ConvertTo-Json -Depth 20 | Set-Content "$($j.output).probe.json"
    Write-Output "OK $($j.output) $((Get-Item -LiteralPath $j.output).Length) bytes display=$($item.geometry) duration=$($result.format.duration) requested=$($j.duration) mode=$($j.mode)"
}
