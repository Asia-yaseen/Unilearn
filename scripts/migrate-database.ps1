$ErrorActionPreference = 'Stop'
$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$migrationDirectory = Join-Path $PSScriptRoot '..\apps\api\database\migrations'
$envFile = Join-Path $PSScriptRoot '..\apps\api\.env'
$databaseUrl = (Get-Content $envFile | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1)
if (-not $databaseUrl) { throw 'apps/api/.env must define DATABASE_URL.' }
$credentials = ((($databaseUrl -split '=')[1] -split '://')[1] -split '@')[0]
$env:PGPASSWORD = [uri]::UnescapeDataString(($credentials -split ':')[-1])

Get-ChildItem -Path $migrationDirectory -Filter '*.sql' | Sort-Object Name | ForEach-Object {
  & $psql -h localhost -p 5432 -U postgres -d unilearn -v ON_ERROR_STOP=1 -f $_.FullName
  if ($LASTEXITCODE -ne 0) { throw "Database migration failed: $($_.Name)" }
}

Write-Output 'UniLearn database migration completed in unilearn.'
