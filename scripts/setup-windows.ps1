$ErrorActionPreference = 'Stop'

Write-Host 'EnergiFlow setup — Windows / SQLite' -ForegroundColor Cyan
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw 'Node.js 20.9+ belum terpasang.' }
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'npm tidak ditemukan.' }

if (-not (Test-Path '.env')) {
  Copy-Item '.env.example' '.env'
  $randomBytes = New-Object byte[] 48
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try {
    $rng.GetBytes($randomBytes)
  }
  finally {
    $rng.Dispose()
  }
  $secret = [Convert]::ToBase64String($randomBytes)
  $envText = Get-Content '.env' -Raw
  $envText = $envText -replace 'replace-with-random-secret-at-least-32-characters-long', $secret
  Set-Content '.env' $envText -NoNewline
  Write-Host 'File .env dibuat dengan AUTH_SECRET acak.' -ForegroundColor Green
}

New-Item -ItemType Directory -Force -Path 'data','storage/uploads' | Out-Null
npm install
if ($LASTEXITCODE -ne 0) { throw 'npm install gagal.' }
npx prisma generate
if ($LASTEXITCODE -ne 0) { throw 'Prisma generate gagal.' }
npx prisma db push
if ($LASTEXITCODE -ne 0) { throw 'Pembuatan skema SQLite gagal.' }
npm run db:seed
if ($LASTEXITCODE -ne 0) { throw 'Seed database gagal.' }
Write-Host 'Setup selesai. Jalankan: npm run dev' -ForegroundColor Green
