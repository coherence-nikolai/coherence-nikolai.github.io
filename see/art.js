function render(index){
const el=document.querySelector('canvas'),w=el.clientWidth,h=el.clientHeight,m=w<721,d=Math.min(2,devicePixelRatio);el.width=w*d;el.height=h*d;const c=el.getContext('2d');c.scale(d,d);let seed=719+index*907;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),S=Math.sin,P=Math.PI;
function grad(y,z,...cols){let g=c.createLinearGradient(0,y*h,0,z*h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function fill(color){c.fillStyle=color;c.fillRect(0,0,w,h)}
function oval(x,y,a,b,col,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,2*P);c.fillStyle=col;c.fill()}
if(index){paintScene()}else{
fill(grad(0,.65,'#95bfd3','#d0dcd9','#f9e6c9','#ffb37e'));
let x=w*(m?.755:.71),y=h*(m?.50:.385),R=w*(m?.111:.051);
let sun=c.createRadialGradient(x,y,0,x,y,h*.55);['#ffdf94','#ffcf8d99','#ffcf8d00'].forEach((a,i)=>sun.addColorStop(i/2,a));fill(sun);
for(let i=0;i<110;i++){let u=r()*w,v=(r()**.48)*y*1.16;for(let j=0;j<13;j++)oval(u+r()*w*.15,v+r()*10,w*r()*.10,r()*4,'#fff7e00a',-.02)}
oval(x,y,R,R,'#fff8d8');
function bird(x,y,s,a){c.save();c.translate(x*w,y*h);c.rotate(a);c.scale(s,s);c.beginPath();c.moveTo(-1,-.2);c.quadraticCurveTo(-.35,-.25,0,0);c.quadraticCurveTo(.35,-.45,1,-.4);c.quadraticCurveTo(.32,-.26,0,.14);c.quadraticCurveTo(-.36,-.14,-1,-.2);c.fillStyle='#314e59';c.fill();c.restore()}
bird(.58,.345+(m?.13:0),w*.010+3,.25);bird(.606,.32+(m?.13:0),w*.006+3,-.16);bird(.553,.328+(m?.13:0),w*.005+2,.10);
function ridge(points,colors,n){
let arr=[],o=r()*30;
for(let i=0;i<=w*2;i++){let t=i/(w*2)*(points.length-1),j=Math.floor(t),f=t-j; let a=points[j]+((points[j+1]||points[j])-points[j])*f;
let v=(a+(m?.085*(1-n/9):.025*(1-n/9)))*h;
for(let k=0;k<8;k++)v+=S(i/w*28*2.13**k+o*k+o)*(m?3+n*.28:6+n*.6)*.59**k;
arr.push(v-r()*(.5+n*.6))}
let color=grad(Math.min(...points),Math.max(...points)+.12,...colors);c.fillStyle=color;c.beginPath();c.moveTo(0,h);arr.forEach((v,i)=>c.lineTo(i/2,v));c.lineTo(w,h);c.fill();
if(n>=3)for(let i=0;i<w*1.8;i++){let u=r()*w,v=arr[Math.floor(u*2)],b=r()*n*.78;oval(u,v,b,b*.78,color);for(let j=0;j<7;j++)oval(u+(r()-.5)*b*2,v-r()*b,b*.26,b*.33,color)}
}
ridge([.47,.49,.46,.45,.47,.46,.48,.48,.45,.46,.44,.45,.46,.43,.42,.4],['#df9f87','#ffce9e'],0)
ridge([.48,.49,.49,.50,.49,.50,.48,.51,.50,.47,.48,.50,.49,.5,.47,.45,.46,.46],['#be8e88','#ffd7a9'],1)
ridge([.53,.53,.55,.53,.51,.52,.55,.54,.53,.55,.54,.51,.50,.51,.50,.49,.44,.44,.43,.42],['#947e8a','#ffd3ae'],2)
ridge([.45,.46,.48,.48,.5,.53,.54,.56,.56,.58,.59,.6,.58,.58,.57,.58,.6],['#5b7489','#ffd7b3'],3)
ridge([.68,.67,.64,.61,.6,.60,.58,.56,.57,.55,.55,.54,.5,.50,.48,.46],['#3e657e','#e5bcad'],4)
ridge([.51,.54,.54,.56,.6,.61,.64,.64,.66,.65,.67,.70,.68,.66],['#2a5570','#a5b9be'],5)
ridge([.73,.71,.71,.7,.69,.69,.66,.63,.63,.62,.59,.58,.57,.56,.52],['#214a64','#7ca1ab'],6)
ridge([.61,.63,.66,.70,.71,.74,.75,.75,.74,.72,.7,.67,.64,.63,.61],['#153c50','#3e6b76'],7)
ridge([.67,.7,.73,.76,.77,.79,.78,.77,.75,.72,.68,.65,.62,.58],['#0b2936','#113847'],8)
function gum(x,y,a,b,s,depth){
let X=x+a,Y=y+b,q=x+a*.36+b*(r()-.5)*.26,p=y+b*.53;c.strokeStyle='#0a2935';c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(q,p,X,Y);c.lineWidth=s;c.stroke();
if(depth>0){for(let j=-1;j<=1;j++){let t=.4+r()*.6,xx=x*(1-t)**2+2*t*(1-t)*q+t*t*X,yy=y*(1-t)**2+2*t*(1-t)*p+t*t*Y;gum(xx,yy,a*.36+j*Math.abs(b)*(.34+r()*.53),b*(.43+r()*.35),s*.54,depth-1)}}
else for(let i=0;i<150;i++){let u=X+(r()+r()-1)*27,v=Y+(r()+r()-1)*13;oval(u,v,1+r(),1+r()*4,'#0b2935c0',r()*2-1)}}
if(!m){gum(w*.975,h*.73,-w*.049,-h*.19,11,4);gum(w*1.01,h*.74,-w*.028,-h*.17,6,3);gum(-12,h*.75,35,-60,6,3)}
else gum(w*1.04,h*.76,-20,-72,6,3)
}
fill(grad(.69,.87,'#0a273400','#0a2734'));
function paintScene(){
 const [name,sky,glow,far,near,type]=scenes[index]
 const X=w*(.62+r()*.2),Y=h*(m?.52:.37),R=Math.min(w,h)*(.06+r()*.046)
 fill(grad(0,.68,sky,glow,'#fff1cc'))
 const light=c.createRadialGradient(X,Y,0,X,Y,h*.43)
 light.addColorStop(0,'#fffcca98');light.addColorStop(1,'#ffdc9400');fill(light)
 for(let j=0;j<62;j++)oval(r()*w,r()*h*.54,r()*w*.21,r()*h*.009,'#fffdf516',-.025)
 oval(X,Y,R,R,'#fffbe6')
 function line(points,color,width=1){
  c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.strokeStyle=color;c.lineWidth=width;c.stroke()
 }
 function poly(points,color){c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=color;c.fill()}
 const water=['lake','sea','isles','reed','fjord'].includes(type),low=m?.59:.52
 function hill(k){
  const o=r()*12,base=low+.038*k,sharp=['snow','fjord','peak'].includes(type),dune=['dune','hill'].includes(type)
  let pts=[]
  for(let u=0;u<=w;u++){
   let t=u/w,amp=sharp?.14:dune?.052:.08
   let y=base+amp*(.47*S(7*t+o)+.31*S(13*t+o*3)+.24*S(4*t+o))
   if(sharp)y-=amp*(1-Math.abs(((t*4+o)%2)-1))*.86
   if(type==='fjord')y+=.18*(1-Math.abs(t-.5)*2)
   if(type==='sea')y=base-.085*Math.max(0,t-.55)*2
   if(type==='isles')y=base+.05-.116*Math.max(0,S(t*14+o))**.55
   if(!dune)for(let j=0;j<6;j++)y+=.009*S(t*25*2.25**j+o*j)*.58**j
   pts.push([u,y*h])
  }
  const col=grad(base-.13,base+.16,k<2?far:near,k<3?glow:far)
  c.globalAlpha=.48+k*.09
  poly([[0,h],...pts,[w,h]],col)
  c.globalAlpha=1
  if(type==='snow'&&k<3)poly([...pts,...pts.map(([x,y])=>[x,y+Math.max(0,(base-.075)*h-y)*(.4+r()*.5)]).reverse()],'#fffdfaab')
  if(['pine','forest','lake'].includes(type)&&k>=2)for(let u=0;u<w;u+=2){
   let y=pts[u][1],z=(.2+r())*k*3;poly([[u-z*.3,y+4],[u,y-z],[u+z*.3,y+4]],col)
  }
 }
 for(let k=0;k<(water?3:6);k++)hill(k)
 if(water){
  let level=h*(m?.635:.605)
  c.fillStyle=grad(level/h,.84,glow,far,near);c.fillRect(0,level,w,h)
  for(let j=0;j<1500;j++){
   let z=r(),u=r()*w
   oval(u,level+z*h*.25,w*(.003+r()*.022),r()*1.1,Math.abs(u-X)<R*(1+z*2)*r()?'#fff8ccba':j%2?'#ffffff43':near+'35')
  }
  if(type==='sea')for(let j=0;j<4;j++)line(Array.from({length:w},(_,x)=>[x,level+h*(.033*j+.02)+8*S(x/w*5+j)+r()*3]),'#fff9e381',2)
 }
 function pine(x,y,z){
  line([[x,y],[x,y-z]],near,z*.017)
  for(let j=1;j<70;j++){let f=j/82,b=z*f*(.07+r()*.14),v=y-z+z*f
   poly([[x,v-z*.08],[x+b,v+z*.04],[x,v],[x-b,v+z*.035]],near)}
 }
 if(['forest','pine','snow','fjord'].includes(type))for(let j=0;j<15;j++)pine(w*(j%3?.83+r()*.22:r()*.13),h*.81,h*(.1+r()*.34))
 if(['reed','hill','dune','peak','lake'].includes(type))for(let j=0;j<560;j++){
  let x=r()*w,y=h*(.79-(.04+.13*Math.abs(x/w-.5))*r()),a=10+22*S(x/w*6)
  line([[x,h*.84],[x+a*.7,(y+h*.84)/2],[x+a,y]],near,1+r()*2)
  if(j%4===0)oval(x+a,y,1.8,r()*13,near,.35)
 }
 if(type==='forest'||type==='hill')for(let j=0;j<12;j++){let x=w*(.76+r()*.25),y=h*(.48+r()*.18);line([[x,h*.79],[x-7,y]],near,4);for(let k=0;k<130;k++)oval(x+(r()-.5)*70,y+(r()-.5)*25,8,r()*8,near)}
 for(let j=0;j<3+index%5;j++){
  let u=w*(.47+j*.039),v=h*((m?.48:.31)+r()*.05),q=4+r()*6
  line([[u-q,v-3],[u,v],[u+q,v-4]],near,1.2)
 }
}

let img=c.getImageData(0,0,el.width,el.height),buf=img.data;for(let i=0;i<buf.length;i+=4){let e=(r()+r()-1)*12;buf[i]+=e;buf[i+1]+=e;buf[i+2]+=e}c.putImageData(img,0,0)
}
const c=document.querySelector('#orb canvas'),ctx=c.getContext('2d'),PI=Math.PI,tau=PI*2;let current=0;
function draw(){
let w=c.clientWidth,h=c.clientHeight,d=Math.min(2,devicePixelRatio),small=w<=680;
c.width=w*d;c.height=h*d;ctx.scale(d,d);ctx.translate(w/2,h/2);
let R=Math.min(h,w)*.268,seed=231;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),{sin,cos}=Math;
function halo(x,y,r,color){let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)}
ctx.globalCompositeOperation='lighter';
halo(0,0,R*2.6,'#0f0d24');
function color(t,a){const hue=263+65*sin(t+1.3)+70*sin(t-.5)+current*58;return 'hsla('+hue+',98%,69%,'+a+')'}
for(let i=0;i<120;i++){let t=i*tau/120;halo(R*cos(t),R*sin(t),R*.79,color(t,.058))}
for(let i=0;i<3200;i++){let a=rand()*tau,r=R*(.83+rand()**2*2.4),x=cos(a)*r,y=sin(a)*r,s=rand()**4*1.1+.23;ctx.fillStyle='rgba(210,208,255,'+rand()*.43+')';ctx.fillRect(x,y,s,s)}
const palette=ctx.createConicGradient(0,0,0);
for(let j=0;j<=180;j++)palette.addColorStop(j/180,color(j*tau/180,1));
ctx.strokeStyle=palette;ctx.lineWidth=.72;
function rad(t,p){return R*(.98+.115*sin(3*t+tau*p+.4)+.069*cos(5*t-tau*p)+.04*sin(8*t+tau*p)+.027*cos(2*t+3*tau*p)+.07*(p-.5))}
for(let i=0;i<184;i++){const p=i/184;ctx.beginPath();ctx.globalAlpha=.072+.057*cos(p*tau*3);for(let j=0;j<=800;j++){const t=tau*j/800,r=rad(t,p);ctx.lineTo(r*cos(t),r*sin(t))}ctx.stroke()}
ctx.globalAlpha=1;
for(let i=0;i<24500;i++){let a=rand()*tau,p=rand(),r=rad(a,p)+(rand()-.5)*R*(.02+rand()**5*.82),x=cos(a)*r,y=sin(a)*r,s=rand()**4*1.23+.28;ctx.fillStyle=color(a,rand()*.75);ctx.fillRect(x,y,s,s)}
}
