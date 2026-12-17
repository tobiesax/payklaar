$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$Host.UI.RawUI.WindowTitle='PayKlaar Marketing - OpenAI activation'
Write-Host 'PayKlaar Marketing | One private campaign test using your OpenAI API billing. No ads published.'
$dir=Join-Path $env:LOCALAPPDATA PayKlaarMarketing
$secret=Read-Host 'Paste your OpenAI API key here and press Enter (hidden)' -AsSecureString
if([pscredential]::new('local',$secret).GetNetworkCredential().Password.Trim() -notmatch '^sk-[A-Za-z0-9_-]{25,}$'){throw 'Not an OpenAI API key. Run Activate.cmd again.'}
$secret | Export-Clixml -LiteralPath "$dir/OpenAI.xml"
$env:PK_FIRST_CAMPAIGN='yes'
& "$PSScriptRoot/Run.ps1"
