const sr=44100,a=new Float32Array(sr*33),sin=Math.sin
function note(t,n,d,v,r=.02){let f=440*2**((n-69)/12)
for(let i=0;i<sr*d;i++){let x=i/sr,p=x*6.283185*f;a[Math.floor(sr*t)+i]+=v*Math.min(1,x/r)*Math.exp(-3*x/d)*(sin(p)+.16*sin(2.003*p)+.12*sin(1.005*p))}}
for(let j=0;j<16;j++){
let c=[[50,57,61,64,66],[45,52,59,61,64],[42,49,56,57,61],[47,54,57,61,62]][j%4]
if(j===15)c=[50,57,61,64,66]
for(let k=0;k<5;k++)note(2*j+.03*k,c[k],3,.019,.18)
for(let k=0;k<3;k++)note(2*j+[0,.75,1.5][k],c[[2,4,3][k]]+12,.78,.019)
if(j<2||j>14)continue
note(2*j,c[0]-12,1.65,.036)
for(let b=0;b<4;b++)for(let i=0;i<8600;i++){let x=i/sr;a[(2*j+b*.5)*sr+i]+=.05*Math.exp(-23*x)*sin(340*x+9*(1-Math.exp(-40*x)));a[(2*j+b*.5+.25)*sr+i]+=.015*(Math.random()-.5)*Math.exp(-78*x)}
}
for(let t of [.08,.3,.55,11.8,19.1,20.93,22.8,23.85,25.25,25.5,27.9,31.04,31.32])note(t,t<.2?74:t<.45?78:t===31.32?86:81,1.3,.042,.008)
for(let i=0;i<a.length;i++)a[i]*=Math.min(1,(a.length-i)/sr/1.7)
require('fs').writeFileSync('music.raw',Buffer.from(a.buffer))
