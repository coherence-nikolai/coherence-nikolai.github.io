function patternHeader(){
  return `<strong class="brand"><svg width="28" height="31" viewBox="0 0 28 31" fill="none" stroke="currentColor" aria-hidden="true"><ellipse cx="14" cy="16" rx="12" ry="8" transform="rotate(-45 14 16)"/><path d="M14 1Q15 15 27 16Q15 17 14 30Q13 17 1 16Q13 15 14 1" fill="currentColor"/></svg>Pattern 8</strong>
  <button class="rest" onclick="openPause()" aria-haspopup="dialog"><svg width="15" height="16" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 3v10m6-10v10"/></svg>Pause</button>
  <button class="appearance" aria-label="Display settings" aria-haspopup="dialog" onclick="appearance()"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 7h10m5 0h3M3 17h3m5 0h10"/><circle cx="15.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/></svg></button>${link(icon('lock')+'<span>'+(saving?'Saved locally':'Session only')+'</span>','privacy','privacy')}`
}
function sheet(cls,html){
  const el=document.createElement('dialog')
  el.className=cls
  el.setAttribute('aria-labelledby','sheet-title')
  el.innerHTML=html
  el.onclose=()=>el.remove()
  document.body.append(el)
  el.showModal()
  return el
}
function appearance(){
 const choices=(kind,labels)=>Object.entries(labels).map(([key,title])=>`<button data-kind="${kind}" data-value="${key}" aria-pressed="${document.body.dataset[kind]===key}">${title}</button>`).join('')
 const panel=sheet('preferences',`<h2 id="sheet-title">Your space</h2>
 <div class="eyebrow">Palette</div><div class="themes">${choices('theme',{paper:'Paper',midnight:'Midnight'})}</div>
 <div class="eyebrow">Experience</div>${choices('mode',{still:'Still<small>Keep the artwork still.</small>',gentle:'Gentle<small>Let the waves and starlight move gently.</small>',immersive:'Immersive<small>Add a slow drift to the sky or leaves.</small>',overloaded:'Low stimulation<small>Hide artwork and use the topic list.</small>'})}
 <p class="small">These choices last for this visit. Reduce Motion keeps everything still.</p><button class="cta" onclick="this.closest('dialog').close()">Done</button>`)
 panel.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{
   const {kind,value}=b.dataset
   document.body.dataset[kind]=value
   panel.querySelectorAll('[data-kind="'+kind+'"]').forEach(c=>c.setAttribute('aria-pressed',c===b))
   $('meta[name="theme-color"]').content=document.body.dataset.theme==='paper'?'#faf7f0':'#0d1729'
 })
}
function openPause(){
 const panel=sheet('pause-panel',`<div id="art" aria-hidden="true"><canvas></canvas></div><h2 id="sheet-title">Take your time.</h2>
    <p aria-live="polite">If you can, turn down one sound or dim a light.</p>
    <button class="cta" autofocus>Another idea</button>
    <button class="quiet">Go back</button><button class="hide-art">Hide image</button>`)
 drawTide(panel)
 const ideas=['Let one task wait. It’s okay to leave it unfinished.',
    'You can show someone this message. “I need a quiet minute. Please give me some space.”',
    'If you can, turn down one sound or dim a light.']
 let i=0
 panel.querySelector('.cta').onclick=()=>{panel.querySelector('p').textContent=ideas[i++%ideas.length]}
 panel.querySelector('.quiet').onclick=()=>panel.close()
 panel.querySelector('.hide-art').onclick=e=>{
   const art=panel.querySelector('#art')
   art.hidden=!art.hidden
   e.target.textContent=art.hidden?'Show image':'Hide image'
 }
}

function gumScene(){
let seed=56;const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
let art='<path d="M428 -28Q351 52 274 71M370 26Q328 107 351 169M406 7Q298 -2 237 32" fill="none" stroke="#795344" stroke-width="5"/>';
function leaf(x,y,a,s,c){
art+='<g transform="translate('+x+' '+y+') rotate('+a+') scale('+s+')"><path d="M0 0Q-36 44 -12 88Q4 115 -1 145Q31 90 13 47Z" fill="'+c+'"/><path d="M0 0Q-36 44 -12 88Q4 115 -1 145Q12 105 1 77Q-8 40 0 0" fill="#f7e9ba" opacity=".16"/><path d="M0 0Q-8 40 1 77Q12 105 -1 145" stroke="#e9d7a3" stroke-width=".85" fill="none"/></g>'}
for(let i=0;i<20;i++)leaf(299+rnd()*118,-30+rnd()*56,rnd()*102-25,.45+rnd()*.62,['#486d65','#90a98c','#648579','#2c5349'][i%4]);
leaf(341,106,24,1.19,'#416c60');leaf(342,111,-19,1.26,'#224a41');leaf(355,59,-18,.91,'#829e8c');leaf(309,60,23,.82,'#688575');
function bloom(x,y,size,angle){
art+='<g transform="translate('+x+' '+y+') rotate('+angle+') scale('+size+')"><path d="M-5 -18Q-20 -5 -17 4H17Q19 -9 5 -18Z" fill="#904334"/><ellipse rx="18" ry="5" cy="4" fill="#c27356"/>';
for(let i=0;i<138;i++){let a=rnd()*2.62-1.31,r=27+rnd()*25,X=Math.sin(a)*r,Y=Math.cos(a)*r+5;
art+='<path d="M'+(rnd()*25-12)+' 4 Q'+X*.55+' '+(Y*.66+8)+' '+X+' '+Y+'" stroke="'+['#cf4241','#e66958','#b83d37','#f79b71'][i%4]+'" stroke-width="1.3" fill="none"/><circle cx="'+X+'" cy="'+Y+'" r="1.25" fill="#ffcf83"/>'}
art+='</g>'}
bloom(240,30,.74,46);bloom(275,69,.96,19);bloom(347,154,1.08,-3);bloom(396,129,.81,-32);
return `
<svg aria-hidden="true" viewBox="0 0 400 260" preserveAspectRatio="none">
<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#fbf6e7"/><stop offset="1" stop-color="#f9e1bc"/></linearGradient><filter id="grain8"><feTurbulence baseFrequency=".68" numOctaves="3" stitchTiles="stitch"/></filter></defs>
<rect width="400" height="260" fill="url(#sky)"/><circle cx="222" cy="142" r="42" fill="#ffcb79" opacity=".74"/>
<path d="M0 195Q40 168 105 198T262 174T400 160V260H0" fill="#ded7af"/><path d="M0 221Q76 207 132 217T284 198T400 183V260H0" fill="#afbd9b"/><path d="M0 234Q121 218 191 242T400 190V260H0" fill="#789889"/>
<g class="branch">${art}</g><rect width="400" height="260" opacity=".13" filter="url(#grain8)" style="mix-blend-mode:multiply"/>
</svg>
`
}

function drawTide(panel){
 const canvas=panel.querySelector('canvas'),ctx=canvas.getContext('2d'),sky=document.createElement('canvas'),s=sky.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 let w,h,H,d,seed,t=0,paused=true,frame,prev=0
const rnd=()=> (seed=seed*16807%2147483647)/2147483647;
function glow(c,x,y,r,color){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function setup(){
seed=731;if(!canvas.clientWidth)return;w=canvas.clientWidth;h=canvas.clientHeight;H=h*.49;d=Math.min(devicePixelRatio,2);
for(let c of [sky,canvas]){c.width=w*d;c.height=h*d;c.getContext('2d').scale(d,d)}
let g=s.createLinearGradient(0,0,0,H);['#051120','#0d2141','#1c4064','#467496','#f1b5a1'].forEach((c,i)=>g.addColorStop([0,.41,.72,.92,1][i],c));s.fillStyle=g;s.fillRect(0,0,w,H+1);
for(let i=0;i<w*H/310;i++){let x=rnd()*w,y=rnd()*H*.91,r=rnd()**5*1.4+.42;s.fillStyle='rgba(235,246,255,'+(.25+rnd()*.7)+')';s.fillRect(x,y,r,r);if(r>1.55)glow(s,x,y,6,'#acdcff88')}
let mx=w*.65,my=H*.55,R=Math.min(25,H*.085);glow(s,mx,my,94,'#ffdda24a');s.fillStyle='#ffefd1';s.beginPath();s.arc(mx,my,R,-.47,Math.PI*1.35);s.bezierCurveTo(mx-R*.67,my+R*.17,mx+R*.35,my+R*.74,mx+R*.89,my-R*.45);s.fill();
g=s.createLinearGradient(0,H,0,h*.65);g.addColorStop(0,'#235071');g.addColorStop(.18,'#0b344f');g.addColorStop(.5,'#082638');g.addColorStop(1,'#061423');s.fillStyle=g;s.fillRect(0,H,w,h-H);
for(let i=0;i<w*2;i++){let a=rnd(),x=rnd()*w,y=H+a*H;s.fillStyle=Math.abs(x-mx)<(7+75*a)*rnd()?'#ffd7af77':'#7dbedd28';s.fillRect(x,y,2+rnd()*22,.4+a*.8)}
for(let j=0;j<4;j++){s.fillStyle=['#294563','#17334b','#0b2337','#09192b'][j];s.beginPath();let L=[.5,.25,.37,.19][j]*w,Y=H*(1+j*.043);s.moveTo(j%2?w:0,Y);for(let x=0;x<L;x+=2){let a=x/L;s.lineTo(j%2?w-x:x,Y-(1-a)*H*(.18+.055*Math.sin(a*11+j)+rnd()*.025+j*.031))}s.lineTo(j%2?w-L:L,Y);s.fill()}
draw()}
function draw(){ctx.drawImage(sky,0,0,w,h);seed=52;
for(let i=0;i<5;i++){
let phase=t*.42+i*2,base=H*(1.07+i*.125),a=H*(.012+i*.008);
function y(x){return base+a*(Math.sin(x/55+phase)+.62*Math.cos(x/26-phase*.55)+.16*Math.sin(x/6+phase*2)+1.2*Math.sin(x/121+i))}
ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=w+2;x+=2)ctx.lineTo(x,y(x)+rnd()*2);ctx.lineTo(w,h);ctx.closePath();ctx.fillStyle='#061d32b0';ctx.fill();
ctx.save();ctx.globalCompositeOperation='lighter';
for(let x=0;x<w;x+=4){let k=.55+.42*Math.sin(x/39+i*6+t*.47);ctx.globalAlpha=k;glow(ctx,x,y(x),6+3*i,'#00adcf52');for(let n=0;n<6;n++){let z=rnd(),r=.35+rnd()*(1+i*.15);ctx.fillStyle=n%2?'#5effed':'#05addb';ctx.fillRect(x+rnd()*5,y(x)+z**3*(6+i*6)-rnd()*4,r,r)}}
ctx.restore()}
let g=ctx.createLinearGradient(0,H*1.38,0,H*2.03);g.addColorStop(0,'#06142300');g.addColorStop(1,'#061423');ctx.fillStyle=g;ctx.fillRect(0,H*1.38,w,h)}
function tick(now){if(paused)return;if(now-prev>=48){t+=Math.min(.1,(now-prev)/1000);prev=now;draw()}frame=requestAnimationFrame(tick)}

 function sync(){
   cancelAnimationFrame(frame)
   paused=motion.matches||!['gentle','immersive'].includes(document.body.dataset.mode)||!canvas.clientWidth
   setup()
   if(!paused)frame=requestAnimationFrame(tick)
 }
 const observer=new ResizeObserver(sync)
 observer.observe(canvas)
 motion.addEventListener('change',sync)
 panel.addEventListener('close',()=>{observer.disconnect();motion.removeEventListener('change',sync);cancelAnimationFrame(frame)})
 sync()
}
