# 작업표시줄, 바로 가기, exe의 아이콘 상태를 로그로 남기기 (그림은 base64)
param([string]$Tag = 'now', [switch]$Need)
Add-Type -AssemblyName System.Drawing, System.Windows.Forms
if (!('Ico' -as [type])) { Add-Type @'
using System; using System.Runtime.InteropServices;
public class Ico { [DllImport("user32.dll")] public static extern IntPtr SendMessage(IntPtr h, int m, IntPtr w, IntPtr l); [DllImport("user32.dll", EntryPoint="GetClassLongPtrW")] public static extern IntPtr Cls(IntPtr h, int i); [DllImport("user32.dll")] public static extern bool SetProcessDPIAware(); }
'@ }
function Out-Image($bmp, $name) { $m = New-Object IO.MemoryStream; $bmp.Save($m, [Drawing.Imaging.ImageFormat]::Png); $b = [Convert]::ToBase64String($m.ToArray()); Write-Host "IMG-BEGIN $Tag-$name"; for ($i = 0; $i -lt $b.Length; $i += 180) { Write-Host "IMG $($b.Substring($i, [Math]::Min(180, $b.Length - $i)))" }; Write-Host 'IMG-END' }
$exe = Join-Path $env:LOCALAPPDATA 'Programs\boksl-diary\Boksl2027.exe'
Write-Host "== $Tag $((Get-Item $exe).VersionInfo.ProductVersion)"
Out-Image ([Drawing.Icon]::ExtractAssociatedIcon($exe).ToBitmap()) 'exe'
$sh = New-Object -ComObject WScript.Shell; $sa = New-Object -ComObject Shell.Application
foreach ($d in 'Desktop', 'Programs') { Get-ChildItem ([Environment]::GetFolderPath($d)) -Filter '복슬*.lnk' | ForEach-Object { $l = $sh.CreateShortcut($_.FullName); $id = $sa.Namespace($_.DirectoryName).ParseName($_.Name).ExtendedProperty('System.AppUserModel.ID'); Write-Host "$d | $($_.Name) | target=$($l.TargetPath) exists=$(if ($l.TargetPath) { Test-Path $l.TargetPath }) | icon=$($l.IconLocation) | aumid=$id" } }
foreach ($p in Get-Process Boksl2027 -ErrorAction SilentlyContinue | Where-Object MainWindowHandle -ne 0) { $h = $p.MainWindowHandle; Write-Host "window '$($p.MainWindowTitle)' small=$([Ico]::SendMessage($h, 0x7F, 0, 0)) big=$([Ico]::SendMessage($h, 0x7F, 1, 0)) class=$([Ico]::Cls($h, -14))" }
$null = [Ico]::SetProcessDPIAware(); $s = [Windows.Forms.Screen]::PrimaryScreen.Bounds; Write-Host "screen $($s.Width)x$($s.Height) explorer=$(@(Get-Process explorer -ErrorAction SilentlyContinue).Count)"
$b = New-Object Drawing.Bitmap $s.Width, 56; $g = [Drawing.Graphics]::FromImage($b); $g.CopyFromScreen(0, $s.Height - 56, 0, 0, $b.Size); Out-Image $b 'taskbar'
