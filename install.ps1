param(
    [string]$RepoUrl = "",
    [ValidateSet("User", "Project")]
    [string]$Scope = "User",
    [switch]$InitRuntime
)

$ErrorActionPreference = "Stop"
$skillName = "keynote-studio-pro"

if ($Scope -eq "User") {
    $baseDir = Join-Path $env:USERPROFILE ".workbuddy\skills"
} else {
    $baseDir = Join-Path (Get-Location).Path ".workbuddy\skills"
}

$targetDir = Join-Path $baseDir $skillName
New-Item -ItemType Directory -Force -Path $baseDir | Out-Null

if ($RepoUrl) {
    if (Test-Path -LiteralPath (Join-Path $targetDir ".git")) {
        git -C $targetDir pull --ff-only
        if ($LASTEXITCODE -ne 0) { throw "git pull failed for $targetDir" }
    } elseif (Test-Path -LiteralPath $targetDir) {
        throw "Target exists and is not a git clone: $targetDir. Remove it manually before cloning."
    } else {
        git clone $RepoUrl $targetDir
        if ($LASTEXITCODE -ne 0) { throw "git clone failed for $RepoUrl" }
    }
} else {
    $sourceDir = Split-Path -Parent $MyInvocation.MyCommand.Path
    $sourceResolved = (Resolve-Path -LiteralPath $sourceDir).Path
    if ($sourceResolved -eq (Resolve-Path -LiteralPath $targetDir -ErrorAction SilentlyContinue).Path) {
        Write-Host "Already installed at $targetDir"
    } else {
        if (Test-Path -LiteralPath $targetDir) {
            Remove-Item -LiteralPath $targetDir -Recurse -Force -Confirm:$false
        }
        Copy-Item -LiteralPath $sourceDir -Destination $targetDir -Recurse -Force
    }
}

if (-not (Test-Path -LiteralPath (Join-Path $targetDir "SKILL.md"))) {
    throw "SKILL.md not found in $targetDir"
}

if (Test-Path -LiteralPath (Join-Path $targetDir "scripts\validate-skill.js")) {
    Push-Location $targetDir
    try {
        node scripts\validate-skill.js
        if ($LASTEXITCODE -ne 0) { throw "Skill validation failed" }
    } finally {
        Pop-Location
    }
}

Write-Host "Installed: $targetDir"

if ($InitRuntime) {
    Push-Location $targetDir
    try {
        node scripts\setup-runtime.js --force
        if ($LASTEXITCODE -ne 0) { throw "setup-runtime.js failed" }
    } finally {
        Pop-Location
    }
}
