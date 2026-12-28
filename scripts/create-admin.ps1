$ErrorActionPreference = 'Stop'

$psql = 'C:\Program Files\PostgreSQL\18\bin\psql.exe'
$envFile = Join-Path $PSScriptRoot '..\apps\api\.env'
$databaseUrl = (Get-Content $envFile | Where-Object { $_ -match '^DATABASE_URL=' } | Select-Object -First 1)
if (-not $databaseUrl) { throw 'apps/api/.env must define DATABASE_URL.' }
$credentials = ((($databaseUrl -split '=')[1] -split '://')[1] -split '@')[0]
$env:PGPASSWORD = [uri]::UnescapeDataString(($credentials -split ':')[-1])
$migration = Join-Path $PSScriptRoot '..\apps\api\database\migrations\003_create_system_admin.sql'

& $psql -h localhost -p 5432 -U postgres -d unilearn -v ON_ERROR_STOP=1 -f $migration
if ($LASTEXITCODE -ne 0) { throw 'Failed to create the UniLearn application administrator.' }

$roleSql = @'
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'unilearn_admin') THEN
    CREATE ROLE unilearn_admin LOGIN SUPERUSER PASSWORD 'Admin@12345';
  ELSE
    ALTER ROLE unilearn_admin LOGIN SUPERUSER PASSWORD 'Admin@12345';
  END IF;
END
$$;
GRANT ALL PRIVILEGES ON DATABASE unilearn TO unilearn_admin;
'@

$roleSql | & $psql -h localhost -p 5432 -U postgres -d postgres -v ON_ERROR_STOP=1
if ($LASTEXITCODE -ne 0) { throw 'Failed to create the PostgreSQL administrator role.' }

Write-Output 'UniLearn administrators created successfully.'
