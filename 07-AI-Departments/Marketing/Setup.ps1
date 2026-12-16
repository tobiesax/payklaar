$ErrorActionPreference='Stop'
$dir=Join-Path $env:LOCALAPPDATA PayKlaarMarketing
New-Item -ItemType Directory -Force $dir | Out-Null
foreach($item in 'Telegram','OpenAI'){
 $file=Join-Path $dir "$item.xml"
 $secret=Read-Host "Paste $item credential (hidden). Enter keeps existing or skips" -AsSecureString
 if($secret.Length){$secret | Export-Clixml -LiteralPath $file}
}
& "$PSScriptRoot/Run.ps1"
