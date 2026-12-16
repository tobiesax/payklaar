const fs=require('fs'),R=44100,N=33*R,B=60/117,S=Math.sin,T=2*Math.PI,F=m=>440*2**((m-69)/12)
const mix=[new Float32Array(N),new Float32Array(N)]
let seed=713
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function hit(beat,len,pan,vol,fn){
 let start=Math.round(beat*B*R),l=vol*Math.sqrt(1-pan),r=vol*Math.sqrt(1+pan)
 for(let i=0;i<len*R && start+i<N;i++){
 let t=i/R,v=fn(t,i)*Math.min(1,(len-t)*60)
 mix[0][start+i]+=l*v;mix[1][start+i]+=r*v
 }}
function keys(b,m,d,v,p,bell=false){
 let w=T*F(m)
 hit(b,d,p,v,t=>{
 let z=w*t,mod=(bell?2.4:1.1)*Math.exp(-t*8)*S(z*(bell?3.001:2.002))
 return (1-Math.exp(-t*400))*Math.exp(-2.6*t/d)*(.62*S(z+mod)+.32*S(z*1.003+mod)+.19*S(z*2.004)+.075*S(z*4.01)*Math.exp(-8*t))
 })
}
function noise(b,v,p,d,decay,kind){
 let x=0,y=0
 hit(b,d,p,v,t=>{let a=rand()*2-1;x+=.65*(a-x);y+=.32*(x-y)
 return (kind===1?x-y:a-x)*Math.exp(-t*decay)*Math.min(1,t*850)})
}
function log(b,m,v,d){
 const f=F(m)
 hit(b,d,0,v,t=>{
 let z=T*f*(t+.016*(1-Math.exp(-t*42))+.002*(1-Math.exp(-t*450)))
 let snap=Math.exp(-t*24)
 return Math.tanh(1.5*S(z+1.45*snap*S(2*z))+.44*S(z*2)+.3*snap*S(4*z))*Math.exp(-t*3/d)*Math.min(1,t*900)
 })
}
const chords=[[50,57,60,65,76],[46,53,57,62,65],[48,55,58,64,74],[45,52,55,60,64]]
for(let bar=0;bar<16;bar++){
 let b=bar*4,c=chords[bar===15?0:bar%4],drive=bar>=3&&bar<15
 for(let [j,m] of c.entries()){
 keys(b+j*.019,m,2.16,.037,(j-2)*.24)
 if(bar<15)keys(b+2.76+j*.009,m,.51,.024,(2-j)*.22)
 }
 if(bar===15)break
 for(let q=0;q<4;q++){
 let a=b+q
 if(bar>0||q===0)hit(a,.34,0,.145,t=>Math.tanh(1.6*S(T*(54*t+2.35*(1-Math.exp(-t*60)))))*Math.exp(-t*13))
 for(let j=0;j<4;j++)noise(a+[0,.287,.5,.786][j],[.039,.065,.102,.058][j],j%2?.48:-.48,.135,[70,45,28,52][j],0)
 if(q%2&&bar>0){
 for(let k=0;k<3;k++)noise(a+.008+k*.017,.077,.12,.1,48,1)
 noise(a+.042,.064,-.2,.21,20,1)
 }
 if(drive){
 noise(a+.504,.058,-.18,.22,19,0)
 let w=T*[390,620,470,510][q]
 hit(a+(q%2?.786:.287),.12,q%2?.38:-.4,.041,t=>S(w*t+1.9*S(1.54*w*t))*Math.exp(-43*t))
 }
 }
 if(drive){
 const root=c[0]-12
 let pattern=bar%2?[[.52,0],[1.28,12],[1.8,7],[2.5,0],[3.28,7],[3.78,12]]:[[0,0],[.78,7],[1.5,12],[2.28,0],[2.79,0],[3.5,7]]
 pattern.forEach(([a,n],i)=>log(b+a,root+n,i%3===0?.18:.134,i%3===0?.43:.25))
 }else log(b+.5,c[0]-12,.105,.65)
 if([2,6,11,14].includes(bar))for(let j=0;j<4;j++)noise(b+3+j*.25,.046+j*.017,.3-j*.2,.09,40,1)
}
for(let i=0;i<4;i++){
 let melody=[[0,74],[.5,77],[.786,81],[2.5,79],[3.28,77],[4.5,74],[5.78,72],[6.5,69],[8.5,72],[9.28,76],[10.5,79],[11.78,76],[12,74],[12.5,77],[13,81]]
 for(let [b,m] of melody){
 if(i<3&&b>=12)continue
 let v=(i===0&&b<1||i===3&&b>=12)?.056:.029
 keys(i*16+b,m,.66,v,-.13,true);keys(i*16+b+.75,m,.53,v*.28,.68,true)
 }}
const out=new Float32Array(N*2)
for(let j=0;j<2;j++){
 let a=mix[j],delay=Math.round(R*(j?.081:.063))
 for(let i=0;i<N;i++){
 let t=i/R
 a[i]+=.095*(a[i-delay]||0)
 let gain=.68+.34*Math.max(0,Math.min(1,(t-30.55)*3))
 out[2*i+j]=Math.tanh(a[i]*gain)*Math.min(1,(33-t)/.85)
 }}
fs.writeFileSync('amapiano.raw',Buffer.from(out.buffer))
