$ErrorActionPreference = 'Stop'
$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$envFile = Join-Path $PSScriptRoot '..\apps\api\.env'
$databaseUrl = (Get-Content $envFile | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1)
if (-not $databaseUrl) { throw 'apps/api/.env must define DATABASE_URL.' }
$credentials = ((($databaseUrl -split '=')[1] -split '://')[1] -split '@')[0]
$env:PGPASSWORD = [uri]::UnescapeDataString(($credentials -split ':')[-1])

$exists = & $psql -h localhost -p 5432 -U postgres -d postgres -Atc "SELECT 1 FROM pg_database WHERE datname = 'unilearn'"
if (-not $exists) {
    & $psql -h localhost -p 5432 -U postgres -d postgres -c 'CREATE DATABASE unilearn'
    if ($LASTEXITCODE -ne 0) { throw 'Failed to create the unilearn database.' }
}

Write-Output 'Database unilearn is ready.'
