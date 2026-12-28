$ErrorActionPreference = 'Stop'
$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$envFile = Join-Path $PSScriptRoot '..\apps\api\.env'
$databaseUrl = (Get-Content $envFile | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1)
if (-not $databaseUrl) { throw 'apps/api/.env must define DATABASE_URL.' }
$credentials = ((($databaseUrl -split '=')[1] -split '://')[1] -split '@')[0]
$env:PGPASSWORD = [uri]::UnescapeDataString(($credentials -split ':')[-1])

$migrationDirectory = Join-Path $PSScriptRoot '..\apps\api\database\migrations'
$migrationTables = Get-ChildItem -Path $migrationDirectory -Filter '*.sql' |
  Get-Content |
  Select-String -Pattern 'CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][a-zA-Z0-9_]*)' |
  ForEach-Object { $_.Matches[0].Groups[1].Value } |
  Select-Object -Unique
$expectedTableCount = $migrationTables.Count

$tableCount = & $psql -h localhost -p 5432 -U postgres -d unilearn -Atc `
  "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';"

if ([int]$tableCount -ne $expectedTableCount) {
    throw "Expected $expectedTableCount tables from migrations, found $tableCount."
}

Write-Output "PostgreSQL check passed: $tableCount UniLearn tables found."
