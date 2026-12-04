param([int]$Port = 3001)
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$nodeExecutable = (Get-Command node -ErrorAction Stop).Source
$baseUrl = "http://127.0.0.1:$Port"
$ready = $false
try {
    $page = Invoke-WebRequest -UseBasicParsing -Uri "$baseUrl/exercises.html" -TimeoutSec 2
    $ready = $page.Content -match 'exercisePicker'
    if (-not $ready) { throw 'El puerto solicitado esta ocupado por otra aplicacion.' }
} catch {
    $listener = Get-NetTCPConnection -State Listen -LocalPort $Port -ErrorAction SilentlyContinue
    if ($listener) { throw 'El puerto solicitado ya esta ocupado. Cierra el servidor anterior antes de abrir esta copia local.' }
}
if (-not $ready) {
    $logDirectory = Join-Path $PSScriptRoot '.npm-cache'
    New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
    Start-Process -FilePath $nodeExecutable -ArgumentList @('server.js',"--port=$Port") -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logDirectory 'local-server.log') -RedirectStandardError (Join-Path $logDirectory 'local-server-error.log') | Out-Null
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        Start-Sleep -Milliseconds 200
        try { $page = Invoke-WebRequest -UseBasicParsing -Uri "$baseUrl/exercises.html" -TimeoutSec 1; if ($page.Content -match 'exercisePicker') { $ready = $true; break } } catch {}
    }
}
if (-not $ready) { throw 'No se pudo iniciar el servidor local. Revisa .npm-cache/local-server-error.log.' }
Start-Process "$baseUrl/gallery.html"
