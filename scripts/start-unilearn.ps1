$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$frontend = Join-Path $root "apps\web"
$backend = Join-Path $root "apps\api"

function Get-EndpointStatus {
  param([string]$Url)

  try {
    return [int](Invoke-WebRequest -Uri $Url -TimeoutSec 2 -UseBasicParsing -ErrorAction Stop).StatusCode
  } catch {
    $script:lastProbeError = $_.Exception.Message
    return 0
  }
}

function Wait-ForEndpoint {
  param(
    [string]$Name,
    [string]$Url,
    [int]$TimeoutSeconds = 45
  )

  $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
  do {
    $status = Get-EndpointStatus -Url $Url
    if ($status -ge 200 -and $status -lt 300) {
      return
    }
    Start-Sleep -Seconds 1
  } while ($stopwatch.Elapsed.TotalSeconds -lt $TimeoutSeconds)

  throw "$Name did not become healthy at $Url. Last HTTP status: $status. $script:lastProbeError"
}

function Start-ServiceIfNeeded {
  param(
    [string]$Name,
    [string]$Directory,
    [int]$Port,
    [string]$HealthUrl,
    [string]$Command
  )

  $status = Get-EndpointStatus -Url $HealthUrl
  if ($status -ge 200 -and $status -lt 300) {
    Write-Host "$Name is already healthy at $HealthUrl."
    return
  }

  $listeners = @(Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue)
  if ($listeners.Count -gt 0) {
    $processIds = ($listeners | Select-Object -ExpandProperty OwningProcess -Unique) -join ", "
    throw "Port $Port is already in use by PID(s) $processIds, but $Name did not pass its health check at $HealthUrl. Resolve that process before starting another instance. Last probe: $script:lastProbeError"
  }

  Write-Host "Starting $Name..."
  Start-Process -FilePath "powershell.exe" -ArgumentList @(
    "-NoProfile",
    "-ExecutionPolicy", "Bypass",
    "-Command",
    "Set-Location '$Directory'; $Command"
  ) -WindowStyle Hidden | Out-Null

  Wait-ForEndpoint -Name $Name -Url $HealthUrl
  Write-Host "$Name is healthy at $HealthUrl."
}

Start-ServiceIfNeeded -Name "UniLearn API" -Directory $backend -Port 3000 -HealthUrl "http://127.0.0.1:3000/api/health" -Command "npm run dev"
Start-ServiceIfNeeded -Name "UniLearn web app" -Directory $frontend -Port 5173 -HealthUrl "http://127.0.0.1:5173/" -Command "npm run dev"

Write-Host "UniLearn is ready at http://127.0.0.1:5173."
