const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),{spawn}=require('child_process')
const cv=createCanvas(1920,1080),g=cv.getContext('2d'),D='#052f28',L='#d2fa49',W='#f8faf4',G='#13765a',M='#516961',P='#e8f4df'
let photos,t,u
const ease=x=>1-(1-Math.max(0,Math.min(1,x)))**4
function box(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function txt(s,x,y,size,c=D,weight='bold',align='left'){g.fillStyle=c;g.font=weight+' '+size+'px '+(weight==='italic'?'Georgia':'Arial');g.textAlign=align;g.fillText(s,x,y)}
function enter(delay,fn){let a=ease((u-delay)/.58);if(!a)return;g.save();g.globalAlpha=a;g.translate(0,46*(1-a));fn();g.restore()}
function mark(x,y,s,p=1){
g.save();g.translate(x,y);g.scale(s/100,s/100);g.fillStyle=L;g.beginPath();g.roundRect(0,0,100,100,[50,50,50,9]);g.fill()
g.strokeStyle=D;g.lineWidth=10;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(26,52);g.lineTo(26+17*Math.min(1,p*3),52+17*Math.min(1,p*3));if(p>.333)g.lineTo(43+30*(p-.333)*1.5,69-40*(p-.333)*1.5);g.stroke();g.restore()}
function logo(x,y,s,c,p=1){mark(x,y,s,p);g.save();g.beginPath();g.rect(x+s*1.15,y-s*.2,s*4.1*p,s*1.6);g.clip();txt('payklaar',x+s*1.19,y+s*.78,s*.91,c);g.restore()}
function photo(n){let w=photos.width/2;g.save();g.beginPath();g.roundRect(655,42,585,636,46);g.clip();g.drawImage(photos,n%2*w+w*.044,Math.floor(n/2)*w+2,w*.912,w-4,655,42,585,636);g.restore()}
function title(a,b,c,dark=false){enter(0,()=>txt(a,80,255,19,dark?L:G));enter(.05,()=>txt(b,76,348,68,dark?W:D));enter(.22,()=>txt(c,76,426,69,dark?L:G,'italic'))}
function row(y,label,value,delay){enter(delay,()=>{box(708,y,441,76,16,P);txt(label,730,y+46,18,M);txt(value,1126,y+47,22,D,'bold','right')})}
function panel(name){box(666,89,525,542,38,'#00241b15');box(666,80,525,542,38,'white');txt(name,708,156,31);box(708,185,441,2,1,P)}
function pill(y,s,delay){enter(delay,()=>{box(708,y,441,64,32,D);txt(s,928,y+40,21,L,'bold','center')})}
const cuts=[0,1.21,3.75,7.15,12.55,16.85,19.75,25.1]
function frame(time){
t=time;let k=cuts.findLastIndex(x=>x<=t);u=t-cuts[k]
g.resetTransform();g.scale(1.5,1.5)
let dark=[0,4,6,7].includes(k);box(0,0,1280,720,0,dark?D:W)
if(dark){for(let j=0;j<22;j++){g.beginPath();g.ellipse(1180,620,330+13*j,520+17*j,.5+t*.06,0,Math.PI*2);g.strokeStyle='#cbff6524';g.stroke()}}
if(k>0&&k<7){logo(80,64,42,dark?W:D);txt('SOUTH AFRICA     /     2027',80,657,15,dark?L:G)}
if(!k){let p=ease(u/.98);logo(575-235*p,293,122,W,p)}
if(k===1){photo(2);title('THE INVOICE IS DUE','Work done.','Still waiting?');enter(.92,()=>{box(610,510,382,109,24,D);txt('INV-021    /    3 DAYS LATE',639,548,16,L);txt('R4,500.00',639,593,34,W)})}
if(k===2){photo(3);title('THE AWKWARD PART','“Just following','up again…”');enter(.9,()=>{box(80,483,430,71,32,P);let s='Hi Thabo, any news on payment?';txt(s.slice(0,Math.floor((u-.9)*16))+'|',104,527,22,D,'normal')})}
if(k===3){title('01    /    ADD AN INVOICE','Enter it','once.');panel('New invoice');txt('Mokoena Catering    /    INV-021',708,223,18,M);row(248,'Client','Thabo M.',2.46);row(341,'Amount','R4,500.00',3.08);row(434,'Due date','12 March 2027',3.75);pill(535,'✓   Invoice added',4.57)}
if(k===4){title('02    /    WHATSAPP','Reminders in','your voice.',true);enter(.7,()=>{box(80,475,483,100,22,P);txt('Hi Thabo, a reminder that INV-021 is due.',102,513,21,D,'normal');txt('Pay by card or EFT  ↗',102,548,21,G)});panel('Mokoena Catering');row(210,'Due date','Friendly',.2);row(302,'3 days late','Follow-up',1.65);row(394,'7 days late','Firm',2.92);pill(510,'14 days late   ·   Flag for review',3.46)}
if(k===5){title('03    /    SECURE PAYMENT LINK','Your client','chooses.');panel('Pay Mokoena Catering');txt('Invoice INV-021',708,237,20,M);txt('R4,500.00',706,306,54);row(352,'Card','→',.88);row(448,'EFT','→',1.72);enter(2.18,()=>{box(708,448,441,76,16,L);txt('EFT',730,495,22);txt('✓',1102,495,26)})}
if(k===6){title('04    /    PAYMENT RECEIVED','R4,500.00','Paid by EFT.',true);panel('Payment activity');['Deposit received','Matched to INV-021','Reminders stopped','Receipt sent'].forEach((v,i)=>enter([.15,1.12,2.95,4.02][i],()=>{mark(709,220+i*92,47);txt(v,779,252+i*92,24)}))}
if(k===7){logo(494,112,58,W,ease(u/.75));enter(.62,()=>txt('Get paid without',640,305,82,W,'bold','center'));enter(1.23,()=>txt('the chasing.',640,399,95,L,'italic','center'));enter(2.68,()=>{box(383,466,514,82,41,L);txt('Join the waitlist   ↗   payklaar.co.za',640,518,25,D,'bold','center');txt('LAUNCHING IN SOUTH AFRICA    /    2027',640,615,17,W,'bold','center')})}
if(k&&u<.21)box(0,0,1280*(1-ease(u/.21)),720,0,L)
}
async function main(){
photos=await loadImage('../payklaar.png')
if(process.argv[2]==='check'){let c=createCanvas(960,720);[.95,3,6.6,12.3,16.6,19.55,24.7,30].forEach((time,i)=>{frame(time);c.getContext('2d').drawImage(cv,i%2*480,Math.floor(i/2)*180,320,180)});fs.writeFileSync('proof.jpg',c.toBuffer('image/jpeg'));return}
const enc=spawn('./node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe','-loglevel error -y -f rawvideo -pix_fmt rgba -s 1920x1080 -r 24 -i pipe:0 -i voice.mp3 -f f32le -ar 44100 -ac 1 -i music.raw'.split(' ').concat(['-filter_complex','[1:a]volume=2.5dB,adelay=200|200,apad[v];[v][2:a]amix=inputs=2:duration=shortest,volume=1.9,alimiter=limit=0.93[a]','-map','0:v','-map','[a]','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-t','33','../PayKlaar-Launch.mp4']),{stdio:['pipe','inherit','inherit']})
for(let i=0;i<792;i++){frame(i/24);if(!enc.stdin.write(cv.data()))await require('events').once(enc.stdin,'drain')}
enc.stdin.end()
}
main()

