# Copies the local quickcourt database to a new, empty Neon database.
# The local database is only read, never changed.
param(
    [string]$PgBin = 'C:\Program Files\PostgreSQL\19\bin',
    [string]$LocalHost = 'localhost',
    [int]$LocalPort = 5432,
    [string]$LocalUser = 'postgres',
    [string]$LocalDb = 'quickcourt'
)
$ErrorActionPreference = 'Stop'

function Read-Secret($prompt) {
    $secure = Read-Host $prompt -AsSecureString
    [Runtime.InteropServices.Marshal]::PtrToStringBSTR(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)).Trim()
}

function Read-NewPassword($prompt) {
    while ($true) {
        $value = Read-Secret $prompt
        if ($value.Length -ge 10) { return $value }
        Write-Host 'Use at least 10 characters.' -ForegroundColor Yellow
    }
}

$dump = Join-Path $env:TEMP "courtsync-$([guid]::NewGuid()).sql"
try {
    $localPassword = Read-Secret 'Password of your local PostgreSQL'
    $neon = Read-Secret 'Neon connection string (starts with postgresql://)'
    if ($neon -notmatch '^postgres(ql)?://') { throw 'That is not a connection string starting with postgresql://' }
    # Copying needs the direct address, not the pooled one
    $neon = $neon -replace '-pooler\.', '.'

    Write-Host 'The local demo passwords are too simple for a public site, so choose new ones.'
    $adminPassword = Read-NewPassword 'New password for the admin account(s)'
    $otherPassword = Read-NewPassword 'New password for all other copied accounts'

    Write-Host 'Reading the local database...'
    $env:PGPASSWORD = $localPassword
    & "$PgBin\pg_dump.exe" -h $LocalHost -p $LocalPort -U $LocalUser -d $LocalDb `
        --no-owner --no-privileges --no-comments --exclude-table-data=password_reset_codes -f $dump
    if ($LASTEXITCODE -ne 0) { throw 'Could not read the local database. Nothing was copied.' }
    $env:PGPASSWORD = $null

    # The new passwords go in the same transaction, so the simple ones are never online.
    # psql reads them from the environment, which keeps them out of the command line.
    $env:CS_ADMIN = $adminPassword
    $env:CS_OTHER = $otherPassword
    Add-Content -Path $dump -Encoding ascii -Value @'

\getenv admin_password CS_ADMIN
\getenv other_password CS_OTHER
UPDATE public.users SET password_hash = public.crypt(
    CASE WHEN role = 'admin' THEN :'admin_password' ELSE :'other_password' END,
    public.gen_salt('bf', 10));
'@

    Write-Host 'Copying to Neon...'
    & "$PgBin\psql.exe" -d $neon -X -q -v ON_ERROR_STOP=1 --single-transaction -o NUL -f $dump
    if ($LASTEXITCODE -ne 0) { throw 'The copy failed and was undone. The message above says why.' }

    Write-Host 'Done. What is now online:' -ForegroundColor Green
    & "$PgBin\psql.exe" -d $neon -X -c "SELECT (SELECT count(*) FROM public.users) AS users, (SELECT count(*) FROM public.venues) AS venues, (SELECT count(*) FROM public.courts) AS courts, (SELECT count(*) FROM public.reservations) AS reservations"
}
finally {
    $env:PGPASSWORD = $null
    $env:CS_ADMIN = $null
    $env:CS_OTHER = $null
    if (Test-Path $dump) { Remove-Item $dump -Force }
}
