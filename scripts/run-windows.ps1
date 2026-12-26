$ErrorActionPreference = 'Stop'
if (-not (Test-Path '.env')) { throw 'Jalankan scripts/setup-windows.ps1 terlebih dahulu.' }
npm run dev
