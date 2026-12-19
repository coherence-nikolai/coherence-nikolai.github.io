const coasts=[
 ['Tidal Sunset','Atardecer','#f6dfcb','#ffd69a','#cf6256','#482236'],
 ['Glass Bay','Bahía de cristal','#c9e4e8','#ffebcb','#539da0','#133d50'],
 ['Rose Cliffs','Acantilados rosados','#f6cec9','#ffddb7','#c87579','#582f4e'],
 ['Jade Lagoon','Laguna de jade','#bde0d6','#ffeca4','#469482','#104c4a'],
 ['Lavender Strait','Estrecho lavanda','#ddd3ee','#ffdab4','#8982bd','#393456'],
 ['Amber Dunes','Dunas de ámbar','#ffdcac','#fff0bc','#bc7441','#613330'],
 ['Cloud Coast','Costa de nubes','#c4d8e0','#f3f4e6','#6991a7','#18334d'],
 ['Coral Keys','Islas de coral','#ffdccb','#ffcc88','#de765e','#763149'],
 ['Sea Pines','Pinos del mar','#cee4dc','#ffedc6','#659490','#184646'],
 ['Violet Sound','Fiordo violeta','#cec8e9','#f5bac7','#8572a6','#36284e'],
 ['Golden Cape','Cabo dorado','#f2d8ad','#ffec98','#d88954','#663f43'],
 ['Blue Inlet','Caleta azul','#c2dff7','#ffffdc','#508ab8','#153a67'],
 ['Salt Marsh','Marisma','#e3e7c4','#ffe5ae','#87915e','#354636'],
 ['Peach Horizon','Horizonte durazno','#f5c8bd','#ffdeb4','#bd686e','#552744']
];

function paint(idx,waves){

let el=document.querySelector('canvas'),c=el.getContext('2d'),w=el.clientWidth,h=el.clientHeight,m=w<721,d=Math.min(2,devicePixelRatio);
el.width=w*d;el.height=h*d;c.scale(d,d);let seed=735+idx*1447,r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),{sin,cos,PI}=Math;
function grad(y,z,...cols){let g=c.createLinearGradient(0,y,0,z);cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g}
function oval(x,y,a,b,col,angle=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,angle,0,2*PI);c.fill()}
function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
function bg(...cols){rect(0,0,w,h,grad(0,h,...cols))}
function noise(s){let im=c.getImageData(0,0,w*d,h*d),p=im.data;for(let i=0;i<p.length;i+=4){let v=(r()+r()-1)*s;p[i]+=v;p[i+1]+=v;p[i+2]+=v}c.putImageData(im,0,0)}
function line(points,col,s=1){c.strokeStyle=col;c.lineWidth=s;c.beginPath();for(let [x,y] of points)c.lineTo(x,y);c.stroke()}

if(waves){
const Y=h*.50
c.globalCompositeOperation='lighter'
function halo(x,y,rgb,z,a){let g=c.createRadialGradient(x,y,0,x,y,z);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');rect(0,0,w,h,g)}
for(let k=0;k<2;k++){
 let rgb=k?'134,117,255':'255,111,58'
 function wave(x,p){return Y+(k?1:-1)*h*(.119*sin(x*6.28+p*.83-.42)+.04*sin(11*x+2*p)+.035*cos(5*x+p*3)+.045*(p-.5))}
 for(let j=0;j<65;j++)halo(j*w/64,wave(j/64,.5),rgb,m?69:165,.014)
 for(let j=0;j<104;j++){
 let p=j/103;line(Array.from({length:640},(_,i)=>[i/639*w,wave(i/639,p)]),'rgba('+rgb+','+(.055+.16*cos(p*7)**6)+')',.8)
 }
 for(let j=0;j<4700;j++){let x=r();oval(x*w,wave(x,r())+(r()-.5)*r()**3*180,.2+r()**4,.2+r()**3,'rgba('+rgb+','+r()*.74+')')}
}
halo(w*.49,Y,'255,145,86',m?44:90,.32)
return}
if(idx===0){
bg('#f6dfcb','#fff1d8','#f9c297','#a54542')
let X=w*(m?.68:.768),Y=h*(m?.593:.418),R=Math.min(w*.19,h*.155);
let g=c.createRadialGradient(X,Y,1,X,Y,R*2.7);g.addColorStop(0,'#ff9e6e88');g.addColorStop(1,'#ffcc8800');rect(0,0,w,h,g)
oval(X,Y,R,R,grad(Y-R,Y+R,'#ee6346','#ff9356','#ffcf84'))
for(let j=0;j<65;j++){let x=r()*w,y=Y+(r()-.5)*R*1.8;oval(x,y,r()*w*.13,r()*4,'#fff6d81a')}
for(let i=0;i<5;i++){
 let x=X-R*(1.5-i*.22),y=Y-R*(.77+.25*sin(i*1.3)),a=(m?5:10)*(.6+r())
 line([[x-a,y-3],[x-a*.33,y-2],[x,y+1],[x+a*.43,y-3],[x+a,y-4]],'#633730',m?1:1.6)
}
let sea=h*(m?.655:.57)
for(let k=0;k<4;k++)for(let i=0;i<w;i++){
 let x=i/w,v=sea-(.13+.034*k)*h*Math.max(0,(k%2?1-x:x)-.36)+h*(.043*k+.013*sin(17*x+k)+.005*sin(56*x)+.002*sin(124*x)) + r()*2
 rect(i,v,1.2,h,['#e69e78','#d8896f','#c56953','#ab5651'][k])
}
rect(0,sea,w,h,grad(sea,h,'#ffd69a','#e68362','#9c4346','#58263c'))
for(let i=0;i<4700;i++){
 let x=r()*w,z=r(),y=sea+z*(h-sea)
 oval(x,y,(.003+r()*.03)*w,.25+r()*1.6,Math.abs(x-X)<R*(.16+z)*r()?'#fff9c6c9':i%2?'#fff5d433':'#a8424826')
}
for(let k=0;k<4;k++){
 let p=Array.from({length:w},(_,i)=>[i,sea+(h-sea)*(.25+k*.14+.075*sin(i/w*6+k*2)+.02*cos(i/w*11+k))])
 c.beginPath();c.moveTo(0,h);p.forEach(q=>c.lineTo(...q));c.lineTo(w,h);c.fillStyle=grad(sea,h,['#f4af79','#cf6256','#b04945','#8b3b44'][k],['#ac4f50','#96464d','#733441','#482236'][k]);c.fill()
 for(let j=0;j<24;j++)line(p.map(([x,y])=>[x,y+j*3+sin(x/w*9+j*.06)*j*.8]),j?'#ffd49a35':'#ffdb9c',j?.6:1.6)
}
}else{const [,,sky,light,mid,dark]=coasts[idx],sea=h*(m?.665:.59),X=w*(m?.39+.35*r():.68+.15*r()),Y=sea-h*(.04+r()*.14),R=Math.min(w*.175,h*(.075+r()*.068))
bg(sky,light,mid,dark)
oval(X,Y,R,R,grad(Y-R,Y+R,idx%3?'#fffbe0':'#ffab79',light))
for(let j=0;j<95;j++)oval(r()*w,r()*sea,r()*w*.19,r()*6,'#fffee81c',-.015)
for(let j=0;j<idx%4+2;j++){let x=w*(.46+j*.045),y=Y+h*(r()*.05-.04),z=4+6*r();line([[x-z,y-2],[x,y+1],[x+z,y-3]],dark,1.3)}
function land(points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()}
for(let k=0;k<3;k++){
 const phase=r()*7
 c.globalAlpha=.35+k*.21
 let p=Array.from({length:w},(_,i)=>{
 const x=i/w,u=k%2?1-x:x;let v=.07*sin(x*8+phase)+.03*sin(22*x+phase)+.009*sin(45*x)+r()*.004
 if([1,7,11].includes(idx))v=.09*Math.max(0,sin(x*14+phase))**.6
 else if([2,10].includes(idx))v=.14*(u>.76-k*.05?1:0)+v*.2
 else if([4,9].includes(idx))v=.21*Math.abs(x-.5)*2+v*.85
 else if([6,13].includes(idx))v*=.23
 else v=.12*u+v*.55
 return [i,sea-h*(v-.028*k)]
 })
 c.save();c.beginPath();c.rect(0,0,w,sea);c.clip();land([[0,sea],...p,[w,sea]],k===2?dark:mid);c.restore()
}
c.globalAlpha=1
rect(0,sea,w,h,grad(sea,h,light,mid,dark))
for(let i=0;i<3500;i++){
 let x=r()*w,z=r(),y=sea+z*(h-sea)
 oval(x,y,(.003+r()*.048)*w,.2+r()*1.4,Math.abs(x-X)<R*(.2+z)*r()?'#fffde4ac':i%2?'#fff5d43d':dark+'25')
}
if([1,4,6,11,13].includes(idx)){
 let x=w*.36,y=sea+h*.041,z=m?22:39
 land([[x-z*.55,y],[x,y-z],[x,y]],'#fffcef');land([[x+2,y],[x+2,y-z*.85],[x+z*.38,y]],light)
 land([[x-z*.65,y+2],[x+z*.55,y+2],[x+z*.3,y+6],[x-z*.4,y+6]],dark)
}
for(let k=0;k<3;k++){
 let p=Array.from({length:w},(_,i)=>[i,sea+(h-sea)*(.38+k*.155+(.05+idx%3*.029)*sin(i/w*(5+idx%5)+k+idx)+.019*cos(i/w*11+k))])
 land([[0,h],...p,[w,h]],grad(sea,h*.95,k===2?dark:mid,dark))
 for(let j=0;j<13;j++)line(p.map(([x,y])=>[x,y+j*3+sin(x/w*9+j*.06)*j*.68]),j?light+'37':light,j?.7:1.4)
}
if([5,12].includes(idx))for(let j=0;j<250;j++){
 let x=w*r()*.3,y=h*(.69+r()*.17);line([[x,h*.91],[x+7,y+24],[x+17,y]],dark,1.6);oval(x+17,y,2,r()*12,dark,.32)
}
if([3,8,9].includes(idx))for(let j=0;j<12;j++){
 let x=w*(.8+r()*.24),y=h*(.52+r()*.23),z=h*.84-y
 for(let k=1;k<22;k++)land([[x,y+z*(k-1)/24],[x-z*k*.009,y+z*k/22],[x+z*k*.009,y+z*k/22]],dark)
}
}
noise(13)
}