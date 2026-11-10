$ErrorActionPreference = "Stop"

Set-Location "C:\globalcid"

$config = "$HOME\.cloudflared\config-globalcid.yml"
$cloudflared = (Get-Command cloudflared.exe).Source

if (!(Test-Path $config)) {
    throw "No se encontro la configuracion de Cloudflare."
}

# Permitir los subdominios en Vite
$env:__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS = ".vynacode.dev"

# Iniciar Cloudflare en segundo plano
$tunnel = Start-Process `
    -FilePath $cloudflared `
    -ArgumentList @("tunnel", "--config", "`"$config`"", "run", "globalcid") `
    -WindowStyle Hidden `
    -PassThru

Write-Host ""
Write-Host "========== GLOBALCID =========="
Write-Host "Backend: https://api.vynacode.dev"
Write-Host "Bus:     https://bus.vynacode.dev"
Write-Host "Admin:   https://admin.vynacode.dev"
Write-Host "================================"
Write-Host ""

try {
    pnpm.cmd run dev
}
finally {
    if ($tunnel -and !$tunnel.HasExited) {
        Stop-Process -Id $tunnel.Id -Force -ErrorAction SilentlyContinue
    }
}
