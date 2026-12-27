<#
  Builds the Play Store bundle (.aab) on this PC instead of the EAS queue.

    .\scripts\build-android-local.ps1 -VersionCode 12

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
    6. builds with Gradle in a short, space-free copy of the project (C:\hb). The repo
       path has a space and is long: Windows' 260-character limit and a CMake/Ninja bug
       with spaces both break the native build there
    7. checks the bundle is signed with the upload key and copies it out

  The VersionCode must be higher than every code already on Play (any track).
#>
param(
  [Parameter(Mandatory = $true)][int]$VersionCode,
  [string]$Keystore = $(if ($env:HOMENET_KEYSTORE) { $env:HOMENET_KEYSTORE } else { 'C:\Users\USER\.homenet-keys\homenet-upload.jks' }),
  [string]$OutDir = (Join-Path $env:USERPROFILE 'HomeNet-builds'),
  [string]$WorkDir = 'C:\hb',
  [switch]$AllowDirty
)

$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path

function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Fail($text) { Write-Host "STOP: $text" -ForegroundColor Red; exit 1 }

# 1. Preconditions -----------------------------------------------------------
Step 'Checking inputs'
if ($VersionCode -lt 12) { Fail "VersionCode $VersionCode is already used on Play (11 is the highest, on closed testing). Use 12 or higher." }
foreach ($name in 'HOMENET_KEYSTORE_PASSWORD', 'HOMENET_KEY_ALIAS', 'HOMENET_KEY_PASSWORD') {
  if (-not (Get-Item -Path "Env:$name" -ErrorAction SilentlyContinue)) { Fail "$name is not set in this window." }
}
if (-not (Test-Path -LiteralPath $Keystore)) { Fail "Keystore not found: $Keystore" }
$env:HOMENET_KEYSTORE = $Keystore
# Gradle for this app needs JDK 17 to 21. Android Studio's bundled JDK is 25, which breaks the
# native codegen and CMake steps, so prefer an installed JDK 21 over whatever JAVA_HOME says.
$jdk21 = Get-ChildItem 'C:\Program Files\Eclipse Adoptium' -Directory -Filter 'jdk-21*' -ErrorAction SilentlyContinue | Select-Object -First 1
if ($jdk21) { $env:JAVA_HOME = $jdk21.FullName }
if (-not $env:JAVA_HOME -or -not (Test-Path "$env:JAVA_HOME\bin\java.exe")) { Fail 'JAVA_HOME is not set to a JDK.' }
$javaVersion = (cmd /c "`"$env:JAVA_HOME\bin\java.exe`" -version 2>&1" | Select-Object -First 1)
if ($javaVersion -notmatch '"(17|18|19|20|21)[\."]') { Fail "Gradle needs JDK 17 to 21; JAVA_HOME gives: $javaVersion" }
Write-Host "Using JDK: $javaVersion"
if (-not $env:ANDROID_HOME -or -not (Test-Path "$env:ANDROID_HOME\platform-tools")) { Fail 'ANDROID_HOME is not set to the Android SDK.' }

Push-Location $repo
# The build sets production values; put this window's own settings back afterwards, or a dev
# server started here next would talk to production.
$savedEnv = @{}
Get-ChildItem Env: | Where-Object { $_.Name -like 'EXPO_*' } | ForEach-Object { $savedEnv[$_.Name] = $_.Value }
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
  # Only eas.json decides what goes into the app. This PC's .env files and any EXPO_PUBLIC_*
  # left in the window are for development: one of them turns on made-up demo listings.
  Remove-Item Env:EXPO_PUBLIC_* -ErrorAction SilentlyContinue
  $env:EXPO_NO_DOTENV = '1'
  $env:EXPO_PUBLIC_MESS_FIXTURES = 'false'
  foreach ($p in $prodEnv.PSObject.Properties) {
    Set-Item -Path "Env:$($p.Name)" -Value $p.Value
    Write-Host "  $($p.Name) set"
  }
  if ($env:EXPO_PUBLIC_API_BASE_URL -notmatch '^https://') { Fail 'EXPO_PUBLIC_API_BASE_URL is not an https address.' }

  # 3b. Short, space-free work copy ---------------------------------------------
  Step "Copying the project to $WorkDir (first copy is large and slow)"
  $marker = Join-Path $WorkDir '.homenet-build-copy'
  if ((Test-Path $WorkDir) -and -not (Test-Path $marker)) { Fail "$WorkDir exists and is not a build copy made by this script. Pass -WorkDir with another path." }
  New-Item -ItemType Directory -Force $WorkDir | Out-Null
  Set-Content -Path $marker -Value 'made by scripts/build-android-local.ps1; safe to delete'
  robocopy $repo $WorkDir /MIR /MT:16 /NFL /NDL /NJH /NJS /NP /R:1 /W:1 /XF '.homenet-build-copy' '.env' '.env.*' /XD (Join-Path $repo '.git') (Join-Path $repo 'android') (Join-Path $WorkDir 'android') (Join-Path $repo '.antigravity-tasks') '.cxx' '.expo' | Out-Null
  if ($LASTEXITCODE -ge 8) { Fail 'Copying the project failed.' }
  # /XF also protects files an earlier build already copied, so remove those here.
  Get-ChildItem -LiteralPath $WorkDir -Force -File -Filter '.env*' | Remove-Item -Force

  # 4. Fresh native project ----------------------------------------------------
  Push-Location $WorkDir
  try {
    Step 'expo prebuild --clean'
    npx expo prebuild --platform android --clean --no-install
    if ($LASTEXITCODE -ne 0) { Fail 'expo prebuild failed.' }

    # 5. versionCode -----------------------------------------------------------
    Step "Setting versionCode $VersionCode"
    $gradleFile = Join-Path $WorkDir 'android\app\build.gradle'
    $text = Get-Content -Raw $gradleFile
    $found = [regex]::Matches($text, '(?m)^(\s*)versionCode\s+\d+')
    if ($found.Count -ne 1) { Fail "Expected one versionCode line in build.gradle, found $($found.Count)." }
    $text = [regex]::Replace($text, '(?m)^(\s*)versionCode\s+\d+', "`$1versionCode $VersionCode")
    [System.IO.File]::WriteAllText($gradleFile, $text)

    # 6. Build -----------------------------------------------------------------
    Step 'Gradle bundleRelease (first run is slow)'
    Push-Location (Join-Path $WorkDir 'android')
    try {
      # Gradle writes warnings to stderr; under 'Stop' Windows PowerShell treats that as a failure.
      $ErrorActionPreference = 'Continue'
      & '.\gradlew.bat' --init-script (Join-Path $WorkDir 'scripts\android-signing.init.gradle') --no-daemon bundleRelease
      $gradleExit = $LASTEXITCODE
      $ErrorActionPreference = 'Stop'
      if ($gradleExit -ne 0) { Fail 'Gradle build failed.' }
    } finally { Pop-Location }
  } finally { Pop-Location }

  # 7. Verify and copy out -----------------------------------------------------
  Step 'Verifying the signature'
  $aab = Join-Path $WorkDir 'android\app\build\outputs\bundle\release\app-release.aab'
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

  Step 'Checking what is inside the bundle'
  $js = Join-Path ([System.IO.Path]::GetTempPath()) 'homenet-release.bundle'
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $zip = [System.IO.Compression.ZipFile]::OpenRead($aab)
  try {
    $entry = $zip.GetEntry('base/assets/index.android.bundle')
    if (-not $entry) { Fail 'The bundle has no JavaScript inside.' }
    [System.IO.Compression.ZipFileExtensions]::ExtractToFile($entry, $js, $true)
  } finally { $zip.Dispose() }
  node (Join-Path $repo 'scripts\check-release-bundle.cjs') $js
  $contentExit = $LASTEXITCODE
  Remove-Item -LiteralPath $js -Force
  if ($contentExit -ne 0) { Fail 'The bundle contains development settings. Do not upload it.' }

  New-Item -ItemType Directory -Force $OutDir | Out-Null
  $dest = Join-Path $OutDir "homenet-v$VersionCode-$commit.aab"
  Copy-Item $aab $dest -Force
  $size = '{0:N1} MB' -f ((Get-Item $dest).Length / 1MB)
  Write-Host "`nDone: $dest ($size)" -ForegroundColor Green
  Write-Host "Upload this file to Play Console (the track you chose)."
} finally {
  Remove-Item Env:EXPO_* -ErrorAction SilentlyContinue
  foreach ($name in $savedEnv.Keys) { Set-Item -Path "Env:$name" -Value $savedEnv[$name] }
  Pop-Location
}
