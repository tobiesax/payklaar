$ErrorActionPreference='Stop'
$dir=Join-Path $env:LOCALAPPDATA PayKlaarMarketing
try{
 foreach($item in 'Telegram','OpenAI'){
 $file=Join-Path $dir "$item.xml"
 if(Test-Path $file){
 $credential=[pscredential]::new('local',(Import-Clixml -LiteralPath $file))
 [Environment]::SetEnvironmentVariable("PK_$item",$credential.GetNetworkCredential().Password,'Process')
 }}
 if(!$env:PK_TELEGRAM){throw 'Run Setup first.'}
 node "$PSScriptRoot/bot.mjs"
}finally{$env:PK_TELEGRAM=$null;$env:PK_OPENAI=$null}
