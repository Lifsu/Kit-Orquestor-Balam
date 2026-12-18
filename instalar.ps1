param(
    [Parameter(Mandatory = $true)][string]$Proyecto
)
$ErrorActionPreference = 'Stop'
$kit = $PSScriptRoot

if (-not (Test-Path -LiteralPath $Proyecto -PathType Container)) {
    throw "No existe la carpeta del proyecto: $Proyecto"
}
$Proyecto = (Resolve-Path -LiteralPath $Proyecto).Path
if ($Proyecto -eq $kit) { throw "El destino no puede ser la carpeta del kit." }

function Copy-Folder([string]$origen, [string]$destino, [bool]$sobrescribir) {
    $copiados = 0; $conservados = 0
    $base = (Resolve-Path -LiteralPath $origen).Path
    Get-ChildItem -LiteralPath $base -Recurse -File -Force | Where-Object { $_.FullName -notmatch '[\\/]__pycache__[\\/]' } | ForEach-Object {
        $rel = $_.FullName.Substring($base.Length).TrimStart('\', '/')
        $dst = Join-Path $destino $rel
        if ((Test-Path -LiteralPath $dst) -and -not $sobrescribir) {
            $conservados++
        } else {
            New-Item -ItemType Directory -Force -Path (Split-Path $dst) | Out-Null
            Copy-Item -LiteralPath $_.FullName -Destination $dst -Force
            $copiados++
        }
    }
    return @($copiados, $conservados)
}

function Invoke-Nativo([string]$comando, [string[]]$argumentos) {
    $anterior = $ErrorActionPreference
    $ErrorActionPreference = 'Continue'
    try {
        $texto = (& $comando @argumentos 2>&1 | Out-String)
        $codigo = $LASTEXITCODE
    } catch {
        $texto = ''
        $codigo = 1
    }
    $ErrorActionPreference = $anterior
    return @($texto.Trim(), $codigo)
}

Write-Host ""
Write-Host "Instalando equipo de agentes en: $Proyecto" -ForegroundColor Cyan

$r = Copy-Folder (Join-Path $kit '.claude\agents') (Join-Path $Proyecto '.claude\agents') $true
Write-Host ("  Agentes:   {0} copiados/actualizados" -f $r[0])

$r = Copy-Folder (Join-Path $kit '.claude\skills') (Join-Path $Proyecto '.claude\skills') $true
Write-Host ("  Comandos:  {0} copiados/actualizados" -f $r[0])

$r = Copy-Folder (Join-Path $kit '.claude\hooks') (Join-Path $Proyecto '.claude\hooks') $true
Write-Host ("  Hooks:     {0} copiados/actualizados (guardian, actividad, normas, mapa, metricas)" -f $r[0])

$r = Copy-Folder (Join-Path $kit '.claude\oficina') (Join-Path $Proyecto '.claude\oficina') $true
Write-Host ("  Oficina:   {0} copiados/actualizados (interfaz visual)" -f $r[0])

$r = Copy-Folder (Join-Path $kit 'equipo') (Join-Path $Proyecto 'equipo') $false
Write-Host ("  equipo\:   {0} nuevos, {1} conservados (configuracion existente intacta)" -f $r[0], $r[1])

$python = $null
$version = ''
foreach ($cmd in @('python', 'python3', 'py')) {
    if (Get-Command $cmd -ErrorAction SilentlyContinue) {
        $prueba = Invoke-Nativo $cmd @('--version')
        if ($prueba[0] -match 'Python 3') { $python = $cmd; $version = $prueba[0]; break }
    }
}
if ($python) {
    Write-Host "  Python:    $python ($version) encontrado; guardian, registro, normas y Oficina funcionaran"
} else {
    Write-Host "  Python:    NO encontrado. Sin Python 3 no funcionan el guardian de seguridad, el registro de actividad," -ForegroundColor Yellow
    Write-Host "             el verificador de normas ni La Oficina. Instalalo antes de trabajar con el equipo." -ForegroundColor Yellow
}

if (Get-Command git -ErrorAction SilentlyContinue) {
    $git = Invoke-Nativo 'git' @('-C', $Proyecto, 'rev-parse', '--is-inside-work-tree')
    if ($git[0] -ne 'true') {
        Write-Host "  Git:       el proyecto NO esta en git. Sin git no hay ramas fix/feat ni diff para revisar:" -ForegroundColor Yellow
        Write-Host "             corre 'git init' y un primer commit antes de /iniciar-equipo." -ForegroundColor Yellow
    }
} else {
    Write-Host "  Git:       NO encontrado. El equipo trabaja con ramas y diffs: instala git antes de usarlo." -ForegroundColor Yellow
}

$settings = Join-Path $Proyecto '.claude\settings.json'
$kitSettings = Join-Path $kit '.claude\settings.json'
$equipoSettings = Join-Path $Proyecto '.claude\settings.equipo.json'
if ($python) {
    $existia = Test-Path -LiteralPath $settings
    $resultado = Invoke-Nativo $python @((Join-Path $Proyecto '.claude\hooks\combinar_settings.py'), $settings, $kitSettings, '--python', $python)
    if ($existia) { Write-Host "  Permisos:  el proyecto ya tenia .claude\settings.json; se combina sin borrar nada tuyo:" } else { Write-Host "  Permisos:" }
    $resultado[0] -split "`r?`n" | ForEach-Object { Write-Host "             $_" }
    if ($resultado[1] -ne 0) {
        Copy-Item -LiteralPath $kitSettings -Destination $equipoSettings -Force
        Write-Host "             No se pudo combinar. Se dejo .claude\settings.equipo.json para combinarlo a mano." -ForegroundColor Yellow
    }
} elseif (-not (Test-Path -LiteralPath $settings)) {
    Copy-Item -LiteralPath $kitSettings -Destination $settings
    Write-Host "  Permisos:  .claude\settings.json creado con los permisos y hooks del equipo (los hooks usan 'python')"
} else {
    Copy-Item -LiteralPath $kitSettings -Destination $equipoSettings -Force
    Write-Host "  Permisos:  el proyecto ya tenia .claude\settings.json y no hay Python para combinarlo." -ForegroundColor Yellow
    Write-Host "             Se dejo .claude\settings.equipo.json para que combines las reglas a mano." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Listo. Siguiente paso: abre el proyecto en Claude Code y escribe /iniciar-equipo" -ForegroundColor Green
Write-Host "La sesion arranca como el orquestador (opcion 'agent' de .claude/settings.json)." -ForegroundColor Green
Write-Host "Si quedo settings.equipo.json aparte, arranca con:  claude --agent orquestador" -ForegroundColor Green
