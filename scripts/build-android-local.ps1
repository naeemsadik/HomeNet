<#
  Builds the Play Store bundle (.aab) on this PC instead of the EAS queue.

    .\scripts\build-android-local.ps1 -VersionCode 8

  Needs, set in the same PowerShell window (take them from the password
  manager; never write them into a file or paste them into chat):

    $env:HOMENET_KEYSTORE_PASSWORD = '...'
    $env:HOMENET_KEY_ALIAS         = '...'
    $env:HOMENET_KEY_PASSWORD      = '...'

  The upload key itself is read from $env:HOMENET_KEYSTORE, default
  C:\Users\USER\.homenet-keys\homenet-upload.jks (kept outside the repo).

  What it does, in order:
    1. refuses to run with a dirty working tree or without the signing values
    2. runs the Android release preflight (npm run check:android)
    3. exports the production EXPO_PUBLIC_* values from eas.json, so the app
       points at the production API exactly as an EAS build would
    4. regenerates android/ with expo prebuild --clean (never reuses a stale one)
    5. sets versionCode and signs with the upload key (not the debug key)
    6. builds with Gradle from a short drive letter (Windows path-length limit)
    7. checks the bundle is signed with the upload key and copies it out

  The VersionCode must be higher than every code already on Play (any track).
#>
param(
  [Parameter(Mandatory = $true)][int]$VersionCode,
  [string]$Keystore = $(if ($env:HOMENET_KEYSTORE) { $env:HOMENET_KEYSTORE } else { 'C:\Users\USER\.homenet-keys\homenet-upload.jks' }),
  [string]$OutDir = (Join-Path $env:USERPROFILE 'HomeNet-builds'),
  [string]$DriveLetter = 'H',
  [switch]$AllowDirty
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path

function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Fail($text) { Write-Host "STOP: $text" -ForegroundColor Red; exit 1 }

# 1. Preconditions -----------------------------------------------------------
Step 'Checking inputs'
if ($VersionCode -lt 8) { Fail "VersionCode $VersionCode is already used on Play (7 is the last one built). Use 8 or higher." }
foreach ($name in 'HOMENET_KEYSTORE_PASSWORD', 'HOMENET_KEY_ALIAS', 'HOMENET_KEY_PASSWORD') {
  if (-not (Get-Item -Path "Env:$name" -ErrorAction SilentlyContinue)) { Fail "$name is not set in this window." }
}
if (-not (Test-Path -LiteralPath $Keystore)) { Fail "Keystore not found: $Keystore" }
$env:HOMENET_KEYSTORE = $Keystore
if (-not $env:JAVA_HOME -or -not (Test-Path "$env:JAVA_HOME\bin\java.exe")) { Fail 'JAVA_HOME is not set to a JDK.' }
if (-not $env:ANDROID_HOME -or -not (Test-Path "$env:ANDROID_HOME\platform-tools")) { Fail 'ANDROID_HOME is not set to the Android SDK.' }

Push-Location $repo
try {
  if (-not $AllowDirty) {
    $dirty = git status --porcelain | Where-Object { $_ -notmatch '^\?\? \.antigravity-tasks/' }
    if ($dirty) { Fail "Working tree has uncommitted changes. Commit or stash them, so the bundle matches a commit.`n$($dirty -join "`n")" }
  }
  $commit = (git rev-parse --short HEAD).Trim()
  $branch = (git rev-parse --abbrev-ref HEAD).Trim()
  Write-Host "Building commit $commit on $branch as versionCode $VersionCode"

  # 2. Preflight ---------------------------------------------------------------
  Step 'Android release preflight'
  npm run check:android
  if ($LASTEXITCODE -ne 0) { Fail 'check:android failed.' }

  # 3. Production environment (same values an EAS production build gets) -------
  Step 'Production environment from eas.json'
  $eas = Get-Content -Raw (Join-Path $repo 'eas.json') | ConvertFrom-Json
  $prodEnv = $eas.build.production.env
  if (-not $prodEnv) { Fail 'eas.json has no build.production.env.' }
  foreach ($p in $prodEnv.PSObject.Properties) {
    Set-Item -Path "Env:$($p.Name)" -Value $p.Value
    Write-Host "  $($p.Name) set"
  }
  if ($env:EXPO_PUBLIC_API_BASE_URL -notmatch '^https://') { Fail 'EXPO_PUBLIC_API_BASE_URL is not an https address.' }

  # 4. Fresh native project ----------------------------------------------------
  Step 'expo prebuild --clean'
  npx expo prebuild --platform android --clean --no-install
  if ($LASTEXITCODE -ne 0) { Fail 'expo prebuild failed.' }

  # 5. versionCode -------------------------------------------------------------
  Step "Setting versionCode $VersionCode"
  $gradleFile = Join-Path $repo 'android\app\build.gradle'
  $text = Get-Content -Raw $gradleFile
  $found = [regex]::Matches($text, '(?m)^(\s*)versionCode\s+\d+')
  if ($found.Count -ne 1) { Fail "Expected one versionCode line in build.gradle, found $($found.Count)." }
  $text = [regex]::Replace($text, '(?m)^(\s*)versionCode\s+\d+', "`$1versionCode $VersionCode")
  [System.IO.File]::WriteAllText($gradleFile, $text)

  # 6. Build from a short path -------------------------------------------------
  Step 'Gradle bundleRelease (first run is slow)'
  $drive = "${DriveLetter}:"
  if (Test-Path "$drive\") { Fail "Drive $drive is already in use. Pass -DriveLetter with a free letter." }
  # Map the PARENT folder, not the repo itself: Expo's autolinking looks for
  # package.json by walking up from android/ and never checks a drive root, so a
  # project sitting at H:\ is not found ("Couldn't find package.json up from H:\android").
  $repoName = Split-Path $repo -Leaf
  subst $drive (Split-Path $repo -Parent)
  try {
    Push-Location "$drive\$repoName\android"
    try {
      $init = "$drive\$repoName\scripts\android-signing.init.gradle"
      & ".\gradlew.bat" --init-script $init --no-daemon bundleRelease
      if ($LASTEXITCODE -ne 0) { Fail 'Gradle build failed.' }
    } finally { Pop-Location }
  } finally { subst $drive /d | Out-Null }

  # 7. Verify and copy out -----------------------------------------------------
  Step 'Verifying the signature'
  $aab = Join-Path $repo 'android\app\build\outputs\bundle\release\app-release.aab'
  if (-not (Test-Path $aab)) { Fail "Bundle not found at $aab" }
  $keytool = Join-Path $env:JAVA_HOME 'bin\keytool.exe'
  $signed = (& $keytool -printcert -jarfile $aab) -join "`n"
  if ($signed -match 'Android Debug') { Fail 'The bundle is signed with the DEBUG key. Do not upload it.' }
  $expected = (& $keytool -list -v -keystore $Keystore -alias $env:HOMENET_KEY_ALIAS -storepass:env HOMENET_KEYSTORE_PASSWORD) -join "`n"
  $sha = { param($t) ([regex]::Match($t, 'SHA256:\s*([0-9A-F:]+)')).Groups[1].Value }
  $got = & $sha $signed
  $want = & $sha $expected
  if (-not $got -or $got -ne $want) { Fail "Signature does not match the upload key.`n  bundle: $got`n  key:    $want" }
  Write-Host "Signed with the upload key. SHA-256 $got" -ForegroundColor Green

  New-Item -ItemType Directory -Force $OutDir | Out-Null
  $dest = Join-Path $OutDir "homenet-v$VersionCode-$commit.aab"
  Copy-Item $aab $dest -Force
  $size = '{0:N1} MB' -f ((Get-Item $dest).Length / 1MB)
  Write-Host "`nDone: $dest ($size)" -ForegroundColor Green
  Write-Host "Upload this file to Play Console, Internal testing."
} finally {
  Pop-Location
}
