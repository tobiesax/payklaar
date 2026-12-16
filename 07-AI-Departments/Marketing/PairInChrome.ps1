$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
& "$PSScriptRoot/Run.ps1" | ForEach-Object {
 if($_ -match 'https://t\.me/PayKlaarMarketingBot\?start=[a-f0-9]{32}$'){
 Start-Process -FilePath 'C:\Program Files\Google\Chrome\Application\chrome.exe' -ArgumentList $Matches[0]
 }
}
