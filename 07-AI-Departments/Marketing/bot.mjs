import fs from 'node:fs'
import {randomBytes} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const root=path.dirname(fileURLToPath(import.meta.url))
const brief=fs.readFileSync(path.join(root,'brief.md'),'utf8')
const help=`PayKlaar Marketing • Private drafts
Send a campaign idea or use
/draft Joburg plumbers, 3 Instagram ads
/list — recent drafts
/view 1 — read draft
/revise 1 Make the hook shorter
/feedback Keep headlines under eight words
/approve 1 — mark reviewed only
/results 1 300 12 — record total rand spent and qualified signups
/report — compare costs
No publishing or spend. Use fictional examples only.`
export function empty(){return {offset:0,owner:null,drafts:[],lessons:[]}}
export async function handle(s,m,pin,ai){
 if(!m||m.chat?.type!=='private'||!m.from?.id||m.from.id!==m.chat.id||!m.text||m.from.is_bot)return
 const text=m.text.trim()
 if(!s.owner){
 if(!pin||text!=='/start '+pin)return
 s.owner=m.from.id;return help
 }
 if(m.from.id!==s.owner)return
 if(text.length>2000)return 'Please shorten the request to 2,000 characters.'
 const [cmd,...parts]=text.split(/\s+/),arg=parts.join(' '),id=Number(parts[0]),d=s.drafts[id-1]
 if(['/start','/help'].includes(cmd))return help
 if(cmd==='/list')return s.drafts.slice(-10).map(x=>'#'+x.id+' '+x.status+' · '+x.idea.slice(0,70)).join('\n')||'No drafts yet.'
 if(cmd==='/feedback'){if(!arg)return 'Add a writing preference.';s.lessons.push(arg);return 'Saved for future briefs.'}
 if(cmd==='/report')return s.drafts.filter(x=>x.metrics).map(x=>{
 const [cost,n]=x.metrics;return '#'+x.id+' · R'+cost+' / '+n+' qualified · '+(n?'R'+(cost/n).toFixed(2)+' each':'No conversions')
 }).slice(-30).join('\n')||'No results recorded yet.'
 if(['/view','/approve','/revise','/results'].includes(cmd)&&!d)return 'Choose an existing draft with /list.'
 if(cmd==='/view')return '#'+id+' '+d.status+'\n'+d.copy
 if(cmd==='/approve'){d.status='Approved';return 'Draft #'+id+' approved locally. Nothing published.'}
 if(cmd==='/results'){
 let cost=Number(parts[1]),n=Number(parts[2])
 if(parts.length!==3||!Number.isFinite(cost)||cost<0||!Number.isSafeInteger(n)||n<0)return 'Use /results ID total_rand qualified_signups'
 d.metrics=[cost,n];return 'Totals saved. See /report.'
 }
 if(cmd.startsWith('/')&&!['/draft','/revise'].includes(cmd))return help
 let idea=cmd==='/revise'?parts.slice(1).join(' '):cmd==='/draft'?arg:text
 if(!idea)return 'Describe the campaign or revision.'
 if(!ai)return 'AI drafting needs an OpenAI API key. Run Setup again. Your feedback and reports still work.'
 let copy=await ai({idea,previous:cmd==='/revise'?d.copy:undefined,preferences:s.lessons.slice(-8)})
 if(!copy?.trim())throw Error('empty')
 const draft={id:s.drafts.length+1,idea,copy:copy.slice(0,3500),status:'Draft',created:new Date().toISOString()}
 s.drafts.push(draft);return '#'+draft.id+' · Draft only\n'+draft.copy
}
async function main(){
 const token=process.env.PK_TELEGRAM, key=process.env.PK_OPENAI
 if(!token)throw Error('setup')
 const file=path.join(process.env.LOCALAPPDATA,'PayKlaarMarketing','state.json')
 fs.mkdirSync(path.dirname(file),{recursive:true})
 const s=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):empty()
 const save=()=>{fs.writeFileSync(file+'.tmp',JSON.stringify(s,null,2));fs.renameSync(file+'.tmp',file)}
 async function tg(method,data={}){
 const r=await fetch('https://api.telegram.org/bot'+token+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(45000)})
 const j=await r.json();if(!j.ok)throw Error('Telegram '+j.error_code);return j.result
 }
 const me=await tg('getMe')
 if((await tg('getWebhookInfo')).url){console.log('This bot already has a webhook. Use a dedicated new bot.');return}
 if(s.bot&&s.bot!==me.id){console.log('Different bot detected. Existing pairing preserved.');return}
 s.bot=me.id;save()
 const pin=randomBytes(16).toString('hex')
 console.log('Connected to @'+me.username)
 if(!s.owner)console.log('Open this link privately and tap Start: https://t.me/'+me.username+'?start='+pin)
 else console.log('Owner paired. Send /help.')
 console.log(key?'AI configured.':'AI key missing. Pairing and reporting available.')
 const ai=key?async data=>{
 const r=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model:'gpt-4.1-mini',store:false,instructions:brief,input:JSON.stringify(data),max_output_tokens:900}),signal:AbortSignal.timeout(60000)})
 const j=await r.json()
 if(!r.ok||j.status!=='completed')throw Error('API status '+r.status+' '+(j.error?.code||j.status))
 return j.output.flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n')
 }:null
 if(process.env.PK_FIRST_CAMPAIGN==='yes'&&s.owner&&ai&&!s.pending&&!s.drafts.length){
 const idea='Create three short Instagram ads for Johannesburg plumbers chasing unpaid invoices. Use three distinct angles: awkward reminders, time back after work and clarity about cash flow. Include headline, caption, visual direction and PayKlaar waitlist link for each. No hashtags or invented testimonials.'
 try{
 const copy=await ai({idea,preferences:s.lessons.slice(-8)})
 if(!copy?.trim())throw Error('No text returned')
 s.drafts.push({id:1,idea,copy:copy.slice(0,3500),status:'Draft',created:new Date().toISOString()})
 s.pending='#1 · Private campaign draft only\n'+s.drafts[0].copy
 save()
 console.log('Draft saved. Sending to paired private chat.')
 }catch(e){console.error('Campaign test failed. Check API access and billing.',e.message.startsWith('API status')?e.message:'');process.exitCode=1;return}
 }
 while(true){
 try{
 if(s.pending){await tg('sendMessage',{chat_id:s.owner,text:s.pending,link_preview_options:{is_disabled:true}});delete s.pending;save()}
 const updates=await tg('getUpdates',{offset:s.offset,limit:1,timeout:25,allowed_updates:['message']})
 for(const u of updates){
 let reply
 try{reply=await handle(s,u.message,pin,ai)}catch{reply='Drafting failed. Check the API key, billing and connection, then retry.'}
 s.offset=u.update_id+1
 if(reply)s.pending=reply
 save()
 }
 }catch(e){console.log('Connection or storage error. Retrying in 10 seconds.');await new Promise(r=>setTimeout(r,10000))}
 }
}
if(process.argv[1]===fileURLToPath(import.meta.url))main().catch(()=>{console.error('Startup failed. Check Telegram token, internet and saved state.');process.exitCode=1})


