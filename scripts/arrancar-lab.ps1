# Arranca Lara (y opcionalmente todo el lab) en Windows / PowerShell.
#
#   .\scripts\arrancar-lab.ps1          -> solo Lara con datos mock (sin Keycloak ni backend)
#   .\scripts\arrancar-lab.ps1 -Todo    -> Keycloak, kc-menu, kc-finanzas, orquestador y Lara reales
#
# Requisitos de -Todo: Docker, Java 21, Python con agents\.venv y los .env de cada servicio.
param(
    [switch]$Todo
)

$raiz = Split-Path -Parent $PSScriptRoot

function Start-Terminal {
    param([string]$Titulo, [string]$Carpeta, [string]$Comando)
    $script = "`$Host.UI.RawUI.WindowTitle = '$Titulo'; Set-Location '$Carpeta'; $Comando"
    Start-Process powershell -ArgumentList '-NoExit', '-Command', $script
}

if (-not $Todo) {
    Set-Location (Join-Path $raiz 'apps\lara-web')
    if (-not (Test-Path 'node_modules')) { npm install }
    $env:VITE_USE_MOCKS = 'true'
    Start-Process 'http://localhost:5173'
    npm run dev
    return
}

Start-Terminal 'Keycloak' (Join-Path $raiz 'infra\keycloak') 'docker compose up -d; docker compose logs -f --tail 20'
Start-Terminal 'kc-finanzas BD' (Join-Path $raiz 'services\kc-finanzas') 'docker compose up -d'
Write-Host 'Esperando a Keycloak (~1 min)...'
Start-Sleep -Seconds 60

Start-Terminal 'kc-menu' (Join-Path $raiz 'services\kc-menu') '.\mvnw.cmd spring-boot:run'
Start-Terminal 'kc-finanzas' (Join-Path $raiz 'services\kc-finanzas') '.\mvnw.cmd spring-boot:run'
Start-Terminal 'orquestador' (Join-Path $raiz 'agents') '.\.venv\Scripts\Activate.ps1; python -m uvicorn --factory orquestador.api:create_app --host 127.0.0.1 --port 8010'
Start-Terminal 'Lara' (Join-Path $raiz 'apps\lara-web') 'if (-not (Test-Path node_modules)) { npm install }; $env:VITE_USE_MOCKS = ''false''; npm run dev'

Start-Process 'http://localhost:5173'
Write-Host 'Listo. Para detener: Ctrl+C en cada ventana y docker compose stop en infra\keycloak y services\kc-finanzas.'
