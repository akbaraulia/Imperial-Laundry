[CmdletBinding()]
param(
    [ValidatePattern('^\d+\.\d+\.\d+$')]
    [string]$Version = "1.0.0"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$distRoot = [System.IO.Path]::GetFullPath((Join-Path $repositoryRoot "dist"))
$releaseName = "laundryflow-v$Version"
$releaseRoot = [System.IO.Path]::GetFullPath((Join-Path $distRoot $releaseName))
$applicationRoot = Join-Path $releaseRoot "application"
$documentationRoot = Join-Path $releaseRoot "documentation"
$zipPath = Join-Path $distRoot "$releaseName.zip"
$checksumPath = Join-Path $distRoot "$releaseName.sha256"
$logPath = Join-Path $distRoot "$releaseName-packaging.log"

function Assert-ChildPath {
    param(
        [Parameter(Mandatory = $true)][string]$Candidate,
        [Parameter(Mandatory = $true)][string]$Parent
    )

    $candidatePath = [System.IO.Path]::GetFullPath($Candidate)
    $parentPath = [System.IO.Path]::GetFullPath($Parent).TrimEnd([System.IO.Path]::DirectorySeparatorChar)
    $prefix = "$parentPath$([System.IO.Path]::DirectorySeparatorChar)"

    if (-not $candidatePath.StartsWith($prefix, [System.StringComparison]::OrdinalIgnoreCase)) {
        throw "Refusing to modify path outside release root: $candidatePath"
    }
}

function Remove-ReleaseItem {
    param([Parameter(Mandatory = $true)][string]$Path)

    Assert-ChildPath -Candidate $Path -Parent $distRoot
    if (Test-Path -LiteralPath $Path) {
        Remove-Item -LiteralPath $Path -Recurse -Force
    }
}

if (-not (Test-Path -LiteralPath $distRoot)) {
    New-Item -ItemType Directory -Path $distRoot | Out-Null
}

Remove-ReleaseItem -Path $releaseRoot
Remove-ReleaseItem -Path $zipPath
Remove-ReleaseItem -Path $checksumPath
Remove-ReleaseItem -Path $logPath

New-Item -ItemType Directory -Path $applicationRoot -Force | Out-Null
New-Item -ItemType Directory -Path $documentationRoot -Force | Out-Null

$applicationDirectories = @(
    "prisma",
    "public",
    "scripts",
    "src",
    "tests"
)

$applicationFiles = @(
    ".env.example",
    ".gitignore",
    "eslint.config.mjs",
    "next.config.ts",
    "package.json",
    "package-lock.json",
    "postcss.config.mjs",
    "prisma.config.ts",
    "README.md",
    "tsconfig.json"
)

foreach ($directory in $applicationDirectories) {
    $source = Join-Path $repositoryRoot $directory
    if (-not (Test-Path -LiteralPath $source)) {
        throw "Required application directory is missing: $directory"
    }
    Copy-Item -LiteralPath $source -Destination $applicationRoot -Recurse -Force
}

foreach ($file in $applicationFiles) {
    $source = Join-Path $repositoryRoot $file
    if (-not (Test-Path -LiteralPath $source)) {
        throw "Required application file is missing: $file"
    }
    Copy-Item -LiteralPath $source -Destination $applicationRoot -Force
}

$databaseCandidates = @(
    (Join-Path $applicationRoot "dev.db"),
    (Join-Path $applicationRoot "prisma\dev.db")
)

foreach ($databasePath in $databaseCandidates) {
    if (Test-Path -LiteralPath $databasePath) {
        Assert-ChildPath -Candidate $databasePath -Parent $releaseRoot
        Remove-Item -LiteralPath $databasePath -Force
    }
}

$packagedUploads = Join-Path $applicationRoot "public\uploads"
if (Test-Path -LiteralPath $packagedUploads) {
    Assert-ChildPath -Candidate $packagedUploads -Parent $releaseRoot
    Get-ChildItem -LiteralPath $packagedUploads -Force |
        Where-Object { $_.Name -ne ".gitkeep" } |
        ForEach-Object { Remove-Item -LiteralPath $_.FullName -Recurse -Force }
}

$internalDocumentation = @("COMMERCIALIZATION-PRODUCT-ROADMAP.md")
Get-ChildItem -LiteralPath (Join-Path $repositoryRoot "docs") -File |
    Where-Object { $_.Name -notin $internalDocumentation } |
    ForEach-Object { Copy-Item -LiteralPath $_.FullName -Destination $documentationRoot -Force }
Copy-Item -LiteralPath (Join-Path $repositoryRoot "README.md") -Destination (Join-Path $documentationRoot "README.md") -Force

$releaseDocuments = @(
    "LICENSE.txt",
    "CHANGELOG.md",
    "README-FIRST.txt",
    "RELEASE-NOTES.md",
    "SUPPORT-POLICY.md"
)

foreach ($document in $releaseDocuments) {
    $source = Join-Path $repositoryRoot $document
    if (-not (Test-Path -LiteralPath $source)) {
        throw "Required release document is missing: $document"
    }
    Copy-Item -LiteralPath $source -Destination $releaseRoot -Force
}

$forbiddenNames = @(".env", ".git", ".next", "node_modules", "dev.db", "prisma\dev.db")
$forbiddenHits = foreach ($name in $forbiddenNames) {
    Get-ChildItem -LiteralPath $releaseRoot -Recurse -Force |
        Where-Object {
            $_.Name -eq $name -or
            $_.FullName.EndsWith($name, [System.StringComparison]::OrdinalIgnoreCase)
        }
}

if ($forbiddenHits) {
    $paths = ($forbiddenHits | Select-Object -ExpandProperty FullName) -join [Environment]::NewLine
    throw "Forbidden release content detected:$([Environment]::NewLine)$paths"
}

Compress-Archive -Path (Join-Path $releaseRoot "*") -DestinationPath $zipPath -CompressionLevel Optimal
$hash = Get-FileHash -LiteralPath $zipPath -Algorithm SHA256
"$($hash.Hash.ToLowerInvariant())  $([System.IO.Path]::GetFileName($zipPath))" |
    Set-Content -LiteralPath $checksumPath -Encoding ascii

$packagedFileCount = (Get-ChildItem -LiteralPath $releaseRoot -Recurse -File -Force | Measure-Object).Count
$logLines = @(
    "LaundryFlow release packaging log",
    "Generated: $((Get-Date).ToString('o'))",
    "Repository: $repositoryRoot",
    "Release: $releaseName",
    "Release directory: $releaseRoot",
    "ZIP: $zipPath",
    "SHA-256: $($hash.Hash.ToLowerInvariant())",
    "Packaged files: $packagedFileCount",
    "Exclusions enforced: .env, .git, .next, node_modules, development databases, personal uploads, caches, build output",
    "Internal documentation excluded: $($internalDocumentation -join ', ')"
)
$logLines | Set-Content -LiteralPath $logPath -Encoding utf8

Write-Output "Release directory: $releaseRoot"
Write-Output "ZIP artifact: $zipPath"
Write-Output "SHA-256 file: $checksumPath"
Write-Output "Packaging log: $logPath"
