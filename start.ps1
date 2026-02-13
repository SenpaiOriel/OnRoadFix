# On Road Fix - Start script when npx/node are not in PATH
# Run: .\start.ps1   or: powershell -ExecutionPolicy Bypass -File .\start.ps1

$paths = @(
    "$env:ProgramFiles\nodejs\node.exe",
    "${env:ProgramFiles(x86)}\nodejs\node.exe",
    "$env:LOCALAPPDATA\Programs\node\node.exe",
    "node"
)

$node = $null
foreach ($p in $paths) {
    if ($p -eq "node") {
        try { $node = (Get-Command node -ErrorAction Stop).Source } catch {}
        break
    }
    if (Test-Path $p) { $node = $p; break }
}

if (-not $node) {
    Write-Host "Node.js not found. Please install from https://nodejs.org and add it to PATH." -ForegroundColor Red
    Write-Host "Or run this from Developer Command Prompt / VS Code terminal where Node is available." -ForegroundColor Yellow
    exit 1
}

$expoCli = Join-Path $PSScriptRoot "node_modules\expo\bin\cli.js"
if (-not (Test-Path $expoCli)) {
    Write-Host "Running npm install first..." -ForegroundColor Yellow
    & $node (Join-Path $PSScriptRoot "node_modules\npm\bin\npm-cli.js") "install" "--prefix" $PSScriptRoot
}
& $node $expoCli start @args
