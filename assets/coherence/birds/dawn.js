(()=>{
const $=s=>document.querySelector(s),canvas=$('.vista canvas'),c=canvas.getContext('2d'),photo=$('.vista img'),TAU=Math.PI*2,{sin,cos,min,max,PI}=Math
let W,H,limit,scale,loading
const clamp=x=>min(1,max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
function path(d,col,l=0){let p=new Path2D(d);if(l){c.strokeStyle=col;c.lineWidth=l;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function oval(x,y,w,h,col,a=0){c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fillStyle=col;c.fill()}
function grad(y,z,...cols){let g=c.createLinearGradient(0,y,0,z);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function clean(){
 let b=document.createElement('canvas');b.width=1672;b.height=941;let g=b.getContext('2d');g.drawImage(photo,0,0)
 for(let [x,y,r,h] of [[1218,374,40,35],[1302,442,45,34]]){
 let im=g.getImageData(x-r-4,y-h-4,2*r+8,2*h+8),d=im.data,s=d.slice(),w=im.width
 for(let j=4;j<2*h+4;j++)for(let i=4;i<2*r+4;i++){
 let u=(i-4)/(2*r),v=(j-4)/(2*h),a=ease(min(u,1-u,v,1-v)*5.8),p=4*(j*w+i)
 for(let k=0;k<3;k++)d[p+k]=(1-a)*s[p+k]+a*((1-u)*s[(j*w+2)*4+k]+u*s[(j*w+w-2)*4+k]+(1-v)*s[(2*w+i)*4+k]+v*s[((im.height-2)*w+i)*4+k])/2
 }g.putImageData(im,x-r-4,y-h-4)
 }photo.src=b.toDataURL('image/jpeg',.96)
}
function resize(){
 W=canvas.clientWidth;H=canvas.clientHeight;scale=min(2,window.devicePixelRatio||1);canvas.width=W*scale;canvas.height=H*scale;c.setTransform(scale,0,0,scale,0,0);limit=$('.vista p').getBoundingClientRect().top-canvas.getBoundingClientRect().top
}
const colours=[
 ['#ff7540','#de2319','#701219','#3195e2','#123878','#0c193a'],
 ['#fffef0','#fff6d8','#a59886','#fffcf1','#e0d4bb','#af9f87'],
 ['#ffedca','#e0c594','#6c4837','#624431','#412f28','#211f20'],
 ['#596368','#21252e','#080d12','#26303a','#161d23','#060a0e']]
function wing(n,p,far,glide){
 let a=colours[n],up=sin(p),bend=sin(p-.62),fold=clamp(-cos(p))*(1-glide),length=[47,57,43,50][n],dy=-up*length*.63,tip=dy-bend*length*.51,dx=3-11*fold+(far?12:-8)-12*glide,tx=dx-8-17*fold
 c.save()
 if(far){c.scale(.93,.82);c.globalAlpha=.97}
 let light=far?grad(0,tip,a[4],a[5]):grad(0,tip,a[3],a[4],a[5])
 path(`M-16 1 Q${dx-22} ${dy} ${tx-10} ${tip*.84} Q${tx+9} ${tip} ${dx+10} ${dy} Q12 ${dy*.45} 9 0Z`,light)
 for(let i=0;i<10;i++){
 let t=i/9,x=tx+9-24*t-5*sin(t*PI),y=tip*(.94+.12*sin(PI*t)-.44*t*t),bx=dx+7-19*t,by=dy*.64
 path(`M${bx-4} ${by} Q${x-3} ${y*.95} ${x} ${y} Q${x+3} ${y+up*2} ${bx+4} ${by} Z`,i%3?light:a[4])
 }
 path(`M-17 1 Q${dx-15} ${dy*.73} ${dx-11} ${dy*.87} L${dx+8} ${dy} Q14 ${dy*.32} 9 1Z`,grad(0,dy,n===3?'#373b42':a[3],n===3?'#fff8e7':a[4]))
 if(n===2||n===0)for(let j=0;j<6;j++)oval(dx*.47-10+j*3,dy*(.32+.05*(j%2)),1.6,1.2,n?'#73a7a7':'#0d2450')
 path(`M7 0 Q14 ${dy*.32} ${dx+9} ${dy} L${tx+10} ${tip}`,'#ffdf995e',1)
 c.restore()
}
function flight(n,x,y,z,time,dir,id,slope){
 let a=colours[n],phase=time*TAU*([4.1,2.15,3.5,2.8][n]+id*.09)+id*2.6,glide=ease((sin(time*2.2+id*2)-.32)*2),p=phase
 p=Math.asin(sin(p)*(1-glide)+glide*.29)
 if(cos(phase)<0)p=PI-p
 c.save();c.translate(x,y+z*1.9*sin(p));c.scale(z*dir,z);c.rotate(slope+.035*sin(p))
 let tail=[-54,-38,-40,-42][n]
 for(let i=-2;i<=2;i++)path(`M-9 -4 L${tail+Math.abs(i)*2} ${6+i*2.4} l2 4 L-10 5Z`,n===0?['#123559','#2363ad','#277ece','#184275','#112446'][i+2]:n===2?'#814a28':n===1?'#e4d6ac':'#111519')
 if(n===2||n===3)for(let j=0;j<(n===2?4:1);j++)path(`M${tail+5+j*5} 2 l2 11`,n===2?'#321f17':'#eee6cd',n===2?2:4)
 wing(n,p+.24,true,glide)
 path('M-26 3 Q-9 -13 12 -9 Q26 -12 23 -3 Q15 10 -2 8 Z',grad(-10,9,a[0],a[1],a[2]))
 if(n===1)path('M20 -13 Q11 -22 2 -18 Q11 -17 16 -9 M20 -13 Q10 -17 5 -13 L17 -10','#ffcf35')
 if(n===3)oval(10,-7,7,5,'#fff2d4')
 oval(18,-7,n===2?11:8.6,n===2?10:8,grad(-15,2,a[0],a[1],a[2]))
 if(!n)oval(21,-3,5,2.6,'#81cef2',-.5)
 if(n===2)path('M6 -8 L27 -11 L27 -7 L9 -4Z','#38251e')
 path(n<2?'M24 -10 Q33 -10 29 -1 L24 -5Z':n===2?'M26 -10 L46 -7 L25 -3Z':'M24 -10 L39 -6 L24 -4Z',n===1||n===2?'#282023':'#efd6ab')
 oval(21,-9,1.8,1.8,'#241914');oval(21.5,-9.5,.56,.56,'#fff9d8')
 wing(n,p,false,glide);c.restore()
}
function flock(n,t){
 const dur=[8,10,8,8][n],dir=n%2?-1:1,base=min(W/560,1.15)*[.91,1.1,1.02,1.03][n]
 for(let j=(n===1?2:1);j>=0;j--){
 let u=(t-j*(n===1?.99:.84))/(dur-(n===1?1.98:.84)),x=(W+base*128)*u-base*64
 if(u<0||u>1)continue
 let mobile=W<761,lo=mobile?102:128,hi=mobile?limit-42:H*.55
 let v=(.47+.22*sin(5*u+n*2+j*.5)+.095*sin(10*u+j*.77)+.18*(j-.6))
 let y=lo+(hi-lo)*v
 if(!mobile)y=min(y,limit-46+ease(((dir>0?x:W-x)/W-.35)*5)*160)
 flight(n,dir>0?x:W-x,y,base*(1-.15*j)*(.8+.25*sin(PI*u)),t,dir,j,.115*cos(5*u+n*2+j*.5)+.08*cos(10*u+j*.77))
 }}
function lyre(t){
 let s=min(1.32,W/450),ground=W>760?H*.815:limit-9,alpha=ease(t/1.2)*ease((14-t)/1.25)
 if(alpha<=0)return
 c.save();c.globalAlpha=alpha;c.translate(W,ground);c.scale(s,s)
 let m=min(W*.57/s,525),p=ease((t-.4)/4.3)-ease((t-9.3)/4.1),x=135-(m+105)*p,turn=1-2*ease((t-8.81)/.22),lift=ease((t-5.9)/1.6)*ease((9-t)/.9),step=x*.22,bob=sin(step*2)*1.5,peck=ease((t-4.5)/.42)*ease((5.85-t)/.38)*(.82+.17*cos(t*13))
 c.save();c.scale(m/340,1)
 path('M5 -2 Q-96 7 -190 0 Q-253 -5 -350 15 Q-281 9 -203 16 L-153 38 L-172 17 Q-74 29 6 39Z',grad(-3,37,'#a67c49','#402e23','#141b16','#071513'))
 path('M0 0 Q-108 9 -191 2 Q-260 -3 -338 14','#d49953',1.7)
 for(let i=0;i<94;i++){let j=i*137%347;oval(-j,5+sin(i*9)*4+min(10,max(0,(j-235)*.08)),2+i%7,1.5,i%3?'#273323':'#998341',sin(i)*.65)}
 c.restore()
 c.translate(x,3+max(0,-x/m-.65)*15);c.scale(turn,1)
 for(let i of [-1,1]){
 let xx=10*i*sin(step),yy=-7*max(0,i*cos(step))*clamp(12*p*(1-p))
 path(`M${i*5} ${-24+bob} L${xx*.35+6} -14 L${xx} ${yy} l-10 1 m10 -1 l6 1`,'#271c15',2.4)
 }
 c.translate(0,-27+bob)
 c.save();c.translate(15,-5);c.rotate(-.25-lift*1.19)
 for(let i=0;i<26;i++){
 let v=i/25-.5,yy=v*(30+lift*85),xx=96-15*v*v+6*sin(i*13)
 path(`M0 0 Q42 ${yy*.8-14} ${xx} ${yy}`,i%2?'#d6bc91b0':'#40302ae0',1.1)
 for(let k=1;k<10;k++)oval(k*xx/10,yy*(k/10)*1.2-6*sin(PI*k/10),3,.41,'#ffe4b167',yy/85+.55)
 }
 for(let dir of [-1,1]){
 c.save();c.scale(1,dir*(.37+.63*lift));let line='M0 0 C25 -9 34 26 59 37 C100 56 123 15 94 15 Q84 15 83 24'
 path(line,'#382519',7);path(line,'#ce9252',4.3);c.setLineDash([3,4]);path(line,'#51301e',4);c.setLineDash([]);path(line,'#ffe8af',.9);c.restore()
 }
 c.restore()
 oval(0,0,24,14,grad(-14,12,'#ae825d','#584033','#231c1b'),-.21)
 path('M-15 -4 Q-1 -25 28 -5 Q-7 12 -15 -4',grad(-15,4,'#b48858','#684023','#3a281e'))
 for(let i=0;i<7;i++)path(`M-8 ${-10+i*1.6} q11 4 30 ${5-i}`,'#e4b9835c',.75)
 c.translate(-13,-3);c.rotate(-peck*1.54+.06*sin(t*5))
 path('M-2 12 Q-14 1 -13 -20 L-5 -23 Q-3 -12 13 -8Z',grad(-21,8,'#3f3026','#756353','#3c3029'))
 oval(-11,-21,9,8,grad(-29,-14,'#a78255','#463426','#786759'))
 path('M-18 -23 Q-28 -22 -33 -17 L-17 -19Z','#251f18');oval(-14,-22,2,2,'#130d08');oval(-14.5,-22.5,.7,.7,'#fff')
 c.restore()
}
let names=['Crimson rosellas','Sulphur-crested cockatoos','Laughing kookaburras','Australian magpies','Superb lyrebird'],short=['Rosellas','Cockatoos','Kookaburras','Magpies','Lyrebird'],starts=[0,12,27,40,52],clock=0,index=-1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,enabled=false,visible=true,last=0,ctx,source,buffers=[]
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
function ui(){
 $('#play').innerHTML=icon(playing?'M9 6v12M15 6v12':'M7 5l11 7-11 7Z');$('#play').setAttribute('aria-label',playing?'Pause':'Play')
 $('#sound').innerHTML=icon('M3 9h4l5-4v14l-5-4H3Z'+(enabled?' M16 8q4 4 0 8M19 5q7 7 0 14':' M16 10l5 5m0-5-5 5'))+'<span>Calls '+(enabled?'on':'off')+'</span>'
 $('#sound').setAttribute('aria-label','Bird calls');$('#sound').setAttribute('aria-pressed',enabled)
}
function hush(){if(source){source.stop();source=null}}
function sync(){
 hush();if(!enabled||!playing||!visible||!buffers[index])return
 let offset=clock-starts[index]-.55
 if(offset>=buffers[index].duration)return
 source=ctx.createBufferSource();source.buffer=buffers[index];source.connect(ctx.destination);source.start(ctx.currentTime+max(0,-offset),max(0,offset))
}
$('#sound').onclick=async()=>{
 enabled=!enabled;ui()
 if(!enabled){hush();return}
 try{
 if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
 await ctx.resume()
 if(!loading)loading=Promise.all(names.map(async (_,i)=>{
   const response=await fetch('/assets/coherence/birds/call'+i+'.mp3')
   if(!response.ok)throw Error('Audio unavailable')
   return ctx.decodeAudioData(await response.arrayBuffer())
 }))
 buffers=await loading
 if(!enabled)return
 if(clock-starts[index]>buffers[index].duration-.5)seek(index);playing=true;ui();sync()
 }catch(e){loading=null;enabled=false;ui();$('#sound').textContent='Retry audio';console.error(e)}
}
function seek(i){clock=starts[i]+(i===4?3.4:1.75);last=0;index=-1;render();ui()}
$('#play').onclick=()=>{playing=!playing;last=0;ui();sync()}
$('#next').onclick=()=>{playing=true;seek((index+1)%5)}
short.forEach((name,i)=>{let b=document.createElement('button');b.textContent=name;b.onclick=()=>{playing=true;seek(i)};$('#chapters').append(b)})
function render(){
 let i=starts.filter(v=>v<=clock).length-1,t=clock-starts[i]
 if(index!==i){index=i;$('#current').textContent=names[i];$('#current').style.fontSize=W<510&&i===1?'17px':'';sync()}
 Array.from($('#chapters').children).forEach((el,j)=>{el.setAttribute('aria-current',i===j);el.style.setProperty('--done',(j===i?100*t/((starts[i+1]||72)-starts[i]):0)+'%')})
 c.clearRect(0,0,W,H)
 for(let k=0;k<4;k++){
 c.save();c.translate(W*(.22+.21*k+.063*sin(clock*TAU/72+k)),H*(.355+k*.065));c.scale(1,.087)
 let fog=c.createRadialGradient(0,0,0,0,0,W*.36);fog.addColorStop(0,'#ffeaca26');fog.addColorStop(1,'#ffedce00');c.fillStyle=fog;c.fillRect(-W,-W,2*W,2*W);c.restore()
 }
 if(i===4)lyre(t);else flock(i,t)
}
function tick(now){
 if(playing&&visible){if(last)clock=(clock+(now-last)/1000)%72;render();last=now}else last=0
 requestAnimationFrame(tick)
}
let inView=true
window.addEventListener('pagehide',()=>{enabled=false;hush();ui()})
function visibility(){visible=inView&&!document.hidden;last=0;sync()}
document.addEventListener('visibilitychange',visibility)
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;visibility()}).observe(canvas)
new ResizeObserver(()=>{resize();index=-1;render()}).observe(canvas)
photo.decode().then(()=>{clean();$('#wildlife').hidden=false;resize();ui();if(!playing)clock=3.7;render();requestAnimationFrame(tick)})

})();