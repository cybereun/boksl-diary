# 스토어용 패키지를 풀어 개발자 모드로 등록하고, 패키지 앱으로 실행되는지 확인
$ErrorActionPreference = 'Stop'
$pkg = Get-ChildItem dist/*.appx | Select-Object -First 1
$dir = Join-Path $env:RUNNER_TEMP 'boksl-appx'; $out = Join-Path $env:RUNNER_TEMP 'boksl-check'
Copy-Item $pkg "$dir.zip"; Expand-Archive "$dir.zip" $dir -Force
Get-ChildItem $dir -Recurse -File | Where-Object Name -Like '*%*' | ForEach-Object { Rename-Item $_.FullName ([uri]::UnescapeDataString($_.Name)) }
Get-Content (Join-Path $dir 'AppxManifest.xml') -Raw | Write-Host
reg add 'HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\AppModelUnlock' /v AllowDevelopmentWithoutDevLicense /t REG_DWORD /d 1 /f | Out-Null
Remove-Item (Join-Path $dir 'AppxBlockMap.xml'), (Join-Path $dir '`[Content_Types`].xml') -ErrorAction SilentlyContinue
Add-AppxPackage -Register (Join-Path $dir 'AppxManifest.xml')
$p = Get-AppxPackage -Name $env:STORE_IDENTITY_NAME; Write-Host "Registered $($p.PackageFullName)"
$exe = Get-ChildItem $dir -Recurse -Filter Boksl2027.exe | Select-Object -First 1
$env:BOKSL_SMOKE = $out
Invoke-CommandInDesktopPackage -PackageFamilyName $p.PackageFamilyName -AppId Boksl2027 -Command 'cmd.exe' -Args "/c set BOKSL_SMOKE=$out&& `"$($exe.FullName)`"" -PreventBreakaway
foreach ($i in 1..30) { Start-Sleep 2; if (Test-Path (Join-Path $out 'result.json')) { break } }
$r = Get-Content (Join-Path $out 'result.json') -Raw; Write-Host $r; $r = $r | ConvertFrom-Json
if (!$r.ok -or $r.updates) { throw '스토어판 점검 실패 (자체 업데이트는 꺼져 있어야 함)' }
