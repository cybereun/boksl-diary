# 실제 Windows에서: 옛 버전 설치 → 스스로 새 버전 받기 → 재설치 → 다시 실행 → 화면과 저장 점검
param([switch]$Live)   # -Live: 진짜 GitHub 릴리스에서 업데이트 받기
$ErrorActionPreference = 'Stop'
$new = (Get-Content package.json -Raw | ConvertFrom-Json).version
$check = Join-Path $PWD 'check'; New-Item -ItemType Directory -Force $check | Out-Null
$exe = Join-Path $env:LOCALAPPDATA 'Programs\boksl-diary\Boksl2027.exe'
$srv = Start-Process python -ArgumentList '-m','http.server','9123','--bind','127.0.0.1','--directory','dist' -PassThru -WindowStyle Hidden
try {
  if (Test-Path $exe) { Start-Process (Get-ChildItem (Split-Path $exe) -Filter 'Uninstall*.exe').FullName -ArgumentList '/S' -Wait; Start-Sleep 8 }
  Remove-Item (Join-Path $env:APPDATA 'Boksl2027'), (Join-Path $env:LOCALAPPDATA 'boksl-diary-updater') -Recurse -Force -ErrorAction SilentlyContinue
  Start-Process (Get-ChildItem dist-old/*Setup*.exe | Select-Object -First 1).FullName -ArgumentList '/S' -Wait
  Get-Process Boksl2027 -ErrorAction SilentlyContinue | Stop-Process -Force
  if (!(Test-Path $exe)) { Get-ChildItem (Join-Path $env:LOCALAPPDATA 'Programs') -Recurse -Depth 1 | Out-Host; throw "Not installed: $exe" }
  Write-Host "Installed $((Get-Item $exe).VersionInfo.ProductVersion)"
  $from = (Get-Item $exe).VersionInfo.ProductVersion; if ($from -like "$new*") { Write-Host 'Same version already released: nothing to update'; return }
  if (!$Live) { $env:BOKSL_UPDATE_URL = 'http://127.0.0.1:9123/' }
  if ($Live) {
    Get-Content (Join-Path (Split-Path $exe) 'resources\app-update.yml') | Write-Host
    # 앱이 보는 목록(releases.atom)에 새 버전이 나타날 때까지 기다린 시간도 기록
    $t0 = Get-Date
    # 업데이트 기능은 목록(atom)과 최신 버전 주소를 모두 보므로, 둘 다 새 버전이 될 때까지 기다림
    foreach ($i in 1..40) {
      $atom = (Invoke-WebRequest 'https://github.com/cybereun/boksl-diary/releases.atom' -Headers @{ Accept = 'application/xml, application/atom+xml, text/xml, */*' }).Content; if ($atom -is [byte[]]) { $atom = [Text.Encoding]::UTF8.GetString($atom) }
      $inFeed = $atom -match "releases/tag/v$([regex]::Escape($new))"; $latest = (Invoke-RestMethod 'https://github.com/cybereun/boksl-diary/releases/latest' -Headers @{ Accept = 'application/json' }).tag_name
      if ($inFeed -and $latest -eq "v$new") { break }; Start-Sleep 10
    }
    Write-Host "After $([int]((Get-Date) - $t0).TotalSeconds)s: feed has v$new = $inFeed, latest = $latest"; Start-Sleep 20
  }
  $old = Start-Process $exe -PassThru
  $ok = $false
  foreach ($i in 1..60) {
    Start-Sleep 3
    $v = if (Test-Path $exe) { (Get-Item $exe).VersionInfo.ProductVersion } else { '' }
    $p = Get-Process Boksl2027 -ErrorAction SilentlyContinue | Where-Object { $_.StartTime -gt $old.StartTime.AddSeconds(15) }
    if ($v -like "$new*" -and $old.HasExited -and $p) { $ok = $true; break }
    # 공개 직후엔 GitHub이 옛 목록을 줄 때가 있음. 앱은 30분 뒤 다시 확인하므로, 여기서는 한 번 껐다 켜서 그다음 확인을 대신함
    if ($Live -and $i -eq 30 -and $v -notlike "$new*") { Write-Host 'First check found nothing: restarting the app once'; Get-Process Boksl2027 -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 2; $old = Start-Process $exe -PassThru }
  }
  Get-Content (Join-Path $env:APPDATA 'Boksl2027\update.log') -ErrorAction SilentlyContinue | ForEach-Object { Write-Host "update.log: $_" }
  if (!$ok) { throw "Auto-update did not finish. Version on disk: $v" }
  Write-Host "Auto-updated to $v and relaunched"
  Start-Sleep 5
  $b = Get-ChildItem (Join-Path $env:APPDATA 'Boksl2027\backups') -Filter '*before-update.json' -ErrorAction SilentlyContinue
  if (!$b) { throw 'No backup before update' }
  Get-Process Boksl2027 -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 2
  Remove-Item Env:BOKSL_UPDATE_URL -ErrorAction SilentlyContinue
  Get-ChildItem ([Environment]::GetFolderPath('Desktop')) -Filter '*.lnk' | ForEach-Object { Write-Host "Desktop shortcut: $($_.Name)" }
  $env:BOKSL_SMOKE = $check
  $s = Start-Process $exe -PassThru
  if (!$s.WaitForExit(60000)) { throw 'Smoke test timed out' }
  $r = Get-Content (Join-Path $check 'result.json') -Raw; Write-Host $r
  $r = $r | ConvertFrom-Json
  if (!$r.ok -or $r.version -ne $new -or !$r.updates) { throw 'Smoke test failed' }
} finally { Stop-Process $srv.Id -ErrorAction SilentlyContinue }
