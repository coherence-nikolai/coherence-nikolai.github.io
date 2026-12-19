
const convergence=(()=>{
const el=document.querySelector('canvas'),ctx=el.getContext('2d'),{sin,cos,PI,exp}=Math,T=PI*2;
let seed=84;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const dust=Array.from({length:1700},()=>[rand(),rand()-.5,rand(),rand(),rand(),rand()]);
const filaments=Array.from({length:86},(_,j)=>[j/85-.5,rand(),rand(),rand()]);
const stars=dust.slice(0,620),sparks=dust.slice(0,950);
const sprites=['#ff7018','#9945ff','#ffca78','#c29aff','#fff4db','#60aaff'].map(col=>{
 let q=document.createElement('canvas');q.width=q.height=150;let a=q.getContext('2d'),g=a.createRadialGradient(75,75,0,75,75,75);
 for(let [p,s] of [[0,'ff'],[.13,'ce'],[.32,'77'],[.6,'25'],[1,'00']])g.addColorStop(p,col+s);
 a.fillStyle=g;a.fillRect(0,0,150,150);return q
});
function glow(x,y,r,i,alpha,s=1){ctx.globalAlpha=alpha;ctx.drawImage(sprites[i],x-r,y-r*s,2*r,2*r*s)}
function resize(){
 const d=Math.min(2,devicePixelRatio,960/el.clientWidth);el.width=el.clientWidth*d;el.height=el.clientHeight*d
}

function ease(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
function mix(x,y,f){return x+(y-x)*f}
function tint(a,b,f){return 'rgb('+a.map((v,i)=>Math.round(mix(v,b[i],f))).join(',')+')'}
function draw(time){
 const single=step!==6||!(quality()||truth);
 const count=single?1:2;
 const n=Math.min(2,Math.floor(time/12.4)),t=time-12.4*n;
 const b=ease(0,5,t)-ease(6.2,11.7,t),theta=time*.44,twine=ease(7,17,time),nest=ease(20,30,time),gold=0,fuse=ease(30.5,36.4,time),soft=ease(34,37.2,time);
 // Both words travel on their own strand. They settle as a pair for Hold.
 const meet=ease(2,5,t)*(1-ease(6.2,10,t));
 const together=meet+(1-meet)*ease(30.9,35.9,time);
 const anchors=[-1,1].map(sign=>{
   const x=sign*(78+10*sin(.9*time+sign))*(1-.65*together);
   const y=sign*mix(55+16*b+9*sin(time*.81+sign),30,together);
   return [x,y]
 });
 const c=ctx,dx=el.width/390,dy=Math.min(dx,el.height/790);
 c.setTransform(dx,0,0,dy,el.width/2,el.height/2);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#0a0915';c.fillRect(-196,-1600,392,3200);c.globalCompositeOperation='lighter';
 glow(0,0,295,single?0:1,.09*(1-gold));glow(0,0,260,2,.06+.09*gold);
 for(let [i,j,z,a,h,k] of stars){
  let x=i*420-210+6*sin(theta*.6+a*T),y=j*473+14*sin(theta*.45+k*T),s=.13+z**5*.78;
  glow(x,y,s*3,!single&&h>.55&&!gold?3:2,(.22+.17*sin(a*T+theta))*(1-Math.abs(j)*1.95));
 }
 // Two twisted sheets fold from a loose braid into a closed orbit.
 const loop=twine,turn=(theta-13.2)*1.3;
 function pos(v,k,p,q){
  if(single){
   const x=226*v, a=v*4.4+.34*sin(theta), bend=sin(a*1.6-theta);
   const pulse=step===6?b:.5+.22*sin(theta);
   const rise=(28+43*pulse)*sin(a)+6*bend;
   const twist=4*v+theta;
   const spread=(38+18*pulse)*(p*cos(twist)+.13*sin(6*p+twist)+.04*q);
   return [x,rise+spread,.46*cos(a)+p*sin(twist)]
  }
  const sign=k?1:-1,s=v*PI,ang=s+sign*turn*.35, bend=cos(s);
  const open=1-loop, phase=theta+.34*sin(theta);
  const a=v*4.9+sign*.24*sin(phase)+.32*sin(v*6-phase);
  const width=(33+b*21)*(1-.49*fuse);
  const twist=sign*(s*2+phase)+k*1.76+.62*sin(s*3+turn);
  const lateral=width*(p*cos(twist)+.18*sin(p*6+twist+q*.44)+.046*cos(5*s+theta+6*p))+q*1.2;
  const depth=sign*.65*cos(ang)+p*sin(twist);
  const amp=44+65*b;
  let x0=238*v,y0=sign*amp*(.82*sin(a)+.17*sin(2*a-theta+k*.35))+lateral;
  const rad=(87+53*b)*(1-.43*fuse)+lateral*.83+6*sin(3*s+sign*phase)*(1-fuse);
  const orbitX=rad*.84*sin(ang)+sign*(49-16*fuse);
  const orbitY=rad*cos(ang)*(1-.18*(1-fuse));
  const petal=sign*(.64+.25*b)*(86+48*b)*sin(2*s+sign*.36*sin(theta))+lateral;
  const x1=(139+24*b)*sin(s)+lateral*.37*cos(s)+sign*10*cos(2*s+phase);
  const y1=petal+sign*15*sin(s+theta);
  let x=mix(x0,mix(x1,orbitX,nest),loop),y=mix(y0,mix(y1,orbitY,nest),loop);
  let perspective=1+.095*depth;
  x*=perspective;y*=perspective;
  // Guide a short section of each sheet to its moving text, retaining the twist.
  const offset=1-Math.abs(1-Math.abs(v-knots[k]));
  const weight=exp(-offset*offset/(.033+.083*nest));
  return [x+weight*shifts[k][0],y+weight*shifts[k][1],depth]
 }
 const shifts=[[0,0],[0,0]],knots=[-.23,.23];
 for(let k=0;k<count;k++){
  const sign=k?1:-1;
  let [ax,ay]=anchors[k];
  let angle=Math.atan2((ax-sign*(49-16*fuse))/.84,ay/(.82+.18*fuse));
  let target=(angle-sign*turn*.35)/PI;
  if(k===0 && angle>0)target-=2;
  knots[k]=mix(knots[k],target,nest);
  while(knots[k]>1)knots[k]-=2;
  while(knots[k]< -1)knots[k]+=2;
  let point=pos(knots[k],k,0,.5);
  shifts[k]=anchors[k].map((v,i)=>v-point[i]);
 }
 const bright=single?1:1-.28*loop-.22*fuse;
 for(let k=0;k<count;k++){
  for(let j=0;j<73;j++){
   let [x,y,z]=pos(2*j/73-1,k,0,.5);
   glow(x,y,62,k,bright*.038*(1-gold));glow(x,y,46,2,bright*.05*gold);
  }
 }
 for(let k=0;k<count;k++){
  const col=[tint(k?[125,58,255]:[255,84,13],[246,153,51],gold),tint(k?[168,72,255]:[255,126,22],[255,204,100],gold),tint(k?[212,167,255]:[255,198,98],[255,244,204],gold)];
  for(let [p,q,a,h] of filaments){
   let strong=a>.89;
   c.beginPath();
   for(let j=0;j<=224;j++){let [x,y]=pos(j/112-1,k,p,q);c.lineTo(x,y)}
   c.lineWidth=strong?.78:.4;c.globalAlpha=bright*(strong?.295:.147);c.strokeStyle=col[strong?2:h<.4?0:1];c.stroke()
  }
  let j=0;
  for(let [i,p,z,a,h,q] of dust){
   let v=((i+(k?1:-1)*time*(.045+.034*z)+5)%1)*2-1;
   let [x,y,depth]=pos(v,k,p,a),drift=(q-.5)*(h**4*(117+fuse*100)+4);
   let size=(.19+.67*z**3)*(1+.46*depth),alpha=(.40+.45*(.5+.5*sin(theta*2+T*a)))*bright;
   y+=drift*(1-.7*loop);x+=loop*drift*sin(T*a);y+=loop*drift*cos(T*a);
   alpha*=1-(1-loop)*ease(.86,1,Math.abs(v));if(j++%7===0)glow(x,y,size*7,gold>h?2:k,alpha*.38);
   c.globalAlpha=alpha;c.fillStyle=col[2];c.fillRect(x-size,y-size,size*2,size*2)
  }
  for(let j=0;j<7;j++){
   let dir=k?1:-1,frac=(time*.064+j*.383)%1,v=(frac*2-1)*dir,p=.42*sin(j*23.5),[x,y]=pos(v,k,p,.5);
   let vis=bright*ease(0,.08,frac)*(1-ease(.92,1,frac));
   for(let l=0;l<18;l++){
    let [x1,y1]=pos(v-l*dir*.004,k,p,.5),[x2,y2]=pos(v-(l+1)*dir*.004,k,p,.5);
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=1.1;c.strokeStyle=col[2];c.globalAlpha=(1-l/18)*.69*vis;c.stroke()
   }
   glow(x,y,20,k,.56*vis*(1-gold));glow(x,y,9,2,vis*gold);glow(x,y,4,4,vis*.9)
  }
 }
 if(!single){
 const light=.12+.18*twine+.43*together+.22*fuse;
 glow(0,0,45,2,light*.38);glow(0,0,21,2,light*.55);glow(0,0,9,4,light*.85);
 glow(0,0,33,4,light*.32,.05);
 }
 if(single)anchors[0]=pos(.049*sin(theta*.85),0,0,.5);
 if(!el.hidden){
  const labels=document.querySelectorAll('.threadWord');
  labels.forEach((label,k)=>{
   const [x,y]=anchors[k];
   label.style.transform='translate(-50%,-50%) translate('+x*el.clientWidth/390+'px,'+y*Math.min(el.clientWidth/390,el.clientHeight/790)+'px)';
  });
 }
}
let last=-Infinity;
function reset(){resize();last=-Infinity}
function show(ms,staticMode){
 if(staticMode)ms=5000;
 if(ms!==last && (ms<last||ms-last>=31)){draw(ms/1000);last=ms}
}
return {reset,show}
})();

'use strict';
const $=s=>document.querySelector(s),main=$('main'),foot=$('footer'),dialog=$('dialog'),panel=$('#panel'),canvas=$('canvas');
const read=(k,v='')=>{try{return localStorage.getItem(k)??v}catch{return v}};
function set(k,v){try{localStorage.setItem(k,String(v))}catch{}}
const date=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
let first=+read('rs.first',date()),locked=+read('rs.lock',-1),lang=read('f2_lang')==='es'?'es':'en',small=read('rs.simple')==='1',large=read('f2_font_large')==='1',reduce=read('rs.reduce')==='1',sound=false,ambience=+read('rs.ambience',0),historyOn=read('rs.history')==='1';
set('rs.first',first);
const tr=(en,es)=>lang==='en'?en:es,scene=()=>locked>=0?locked:((date()-first)%14+14)%14,coast=i=>coasts[i][lang==='en'?0:1],pref=matchMedia('(prefers-reduced-motion: reduce)'),quiet=()=>small||reduce||pref.matches;
let step=0,index=-1,custom='',zone=-1,truth='',tone=-1,note='',lastScene=-1,frame=0,elapsed=0,stamp=null,paused=false,phase='',mic=null,context,bus,source,osc;
const feeling=()=>index<0?custom:CONTRACTIONS[lang][index],quality=()=>tone<0?'':FREQUENCIES[lang][tone].name;
const safe=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function act(id,label,cls=''){return '<button class="'+cls+'" data-go="'+id+'">'+label+'</button>'}
function next(label,id='next'){return act(id,(label||tr('Continue','Continuar'))+' <svg viewBox="0 0 24 24"><path d="M3 12h18m-7-7 7 7-7 7"/></svg>','primary')}
function modal(title,content){$('#heading').textContent=title;panel.innerHTML=content;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function close(){dialog.close()}
$('#close').onclick=close;
dialog.onclose=()=>{panel.replaceChildren();stamp=null};
dialog.onclick=e=>{if(e.target===dialog){let r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
function gallery(){
 modal(tr('Choose a coast','Elige una costa'),'<p>'+tr('Choose a favourite to lock it on this device.','Elige tu favorita para fijarla en este dispositivo.')+'</p>'+act('lock:-1',tr('Daily rotation','Rotación diaria')+(locked<0?' ✓':''),'wide')+'<div class="gallery">'+coasts.map((a,i)=>act('lock:'+i,'<i style="background:linear-gradient('+a.slice(2).join(',')+')"></i>'+coast(i)+(locked===i?' ✓':''))).join('')+'</div>')
}
function settings(){
 const row=(key,label,on)=>'<label>'+label+'<input type="checkbox" id="'+key+'" '+(on?'checked':'')+'></label>';
 modal(tr('Settings','Ajustes'),act('gallery',coast(scene())+' · '+(locked<0?tr('Daily','Diaria'):tr('Locked','Fijada')),'wide')+
 row('simple',tr('Minimalist mode','Modo minimalista'),small)+row('reduce',tr('Reduce motion','Reducir movimiento'),reduce)+row('large',tr('Larger text','Texto grande'),large)+row('audio',tr('Sound','Sonido'),sound)+
 '<label>'+tr('Soundscape','Ambiente')+'<select id="amb">'+[tr('Surf','Oleaje'),tr('Soft tones','Tonos suaves'),tr('Cues only','Solo señales')].map((v,i)=>'<option value="'+i+'" '+(ambience===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
 row('remember',tr('Save completed sessions','Guardar sesiones'),historyOn)+'<p>'+tr('Optional history stays in this browser.','El historial opcional queda en este navegador.')+'</p>'+act('history',tr('My sessions','Mis sesiones'),'wide')+act('about',tr('How it works','Cómo funciona'),'wide')+'<nav><a href="/">'+tr('Home','Inicio')+'</a><a href="/collection/">'+tr('Collection','Colección')+'</a><a href="/about/">'+tr('About','Acerca de')+'</a></nav>')
}
function entries(){try{let v=JSON.parse(read('f2_sessions_log','[]'));return Array.isArray(v)?v:[]}catch{return []}}
function historyView(){
 let items=entries().slice(-30).reverse(),last=read('f2_thread');
 modal(tr('My sessions','Mis sesiones'),(last?'<blockquote>'+safe(last)+'</blockquote>':'')+items.map(v=>'<p>'+safe(new Date(v.ts).toLocaleDateString(lang))+' · '+safe([v.contraction,v.zone,v.frequency].filter(Boolean).join(' · '))+'</p>').join('')+(!last&&!items.length?tr('No saved sessions.','No hay sesiones guardadas.'):act('clear',tr('Clear local history','Borrar historial local'),'wide')))
}
// Keep the score on the same clock as the breath and stop it outside Anchor.
let harmony=[];
function releaseHarmony(){
 for(const [o,g] of harmony){const t=o.context.currentTime;g.gain.setTargetAtTime(0,t,.045);o.stop(t+.25)}
 harmony=[]
}
function score(ms,expansion){
 if(!context||!sound||ambience===2)return;
 const a=context,now=a.currentTime,t=ms/1000;
 if(!harmony.length){
  for(const hz of [146.83,220,293.665,369.994,440,587.33,739.99,880,1174.66]){
   const o=a.createOscillator(),g=a.createGain();o.frequency.value=hz;g.gain.value=0;
   o.connect(g).connect(bus);o.start();harmony.push([o,g])
  }
 }
 const levels=[.09,.065,.05,.03,.024,.018,.023,.018,.014];
 const starts=[0,.8,9,19,24,28,32.2,32.7,33.2];
 const fade=x=>Math.min(1,Math.max(0,x));
 harmony.forEach(([,g],j)=>{
  const volume=(paused||dialog.open||document.hidden||ambience===1&&j<2)?0:
   levels[j]*fade((t-starts[j])/(j<6?2:.7))*fade((37.2-t)/2.5)*(.6+.4*expansion);
  g.gain.setTargetAtTime(volume,now,.08)
 })
}
function audioOff(){
 releaseHarmony();
 if(context){const old=context;bus.gain.setTargetAtTime(0,old.currentTime,.035);setTimeout(()=>old.close().catch(()=>{}),220);context=null}
}
function audioOn(){
 audioOff();if(!sound)return;
 try{
 const a=context=new (window.AudioContext||window.webkitAudioContext)();a.resume().catch(()=>{});bus=a.createGain();bus.gain.value=0;bus.connect(a.destination);bus.gain.setTargetAtTime(.26,a.currentTime,.4);
 if(ambience===2)return;
 let swell=a.createGain(),lfo=a.createOscillator(),depth=a.createGain();lfo.frequency.value=.088;depth.gain.value=.085;swell.gain.value=.16;lfo.connect(depth).connect(swell.gain);swell.connect(bus);lfo.start();
 if(ambience===0){
 const buf=a.createBuffer(1,a.sampleRate*4,a.sampleRate),samples=buf.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 source=a.createBufferSource();source.buffer=buf;source.loop=true;let filter=a.createBiquadFilter();filter.frequency.value=880;source.connect(filter).connect(swell);source.start()
 }else for(let f of [146.83,220]){let o=a.createOscillator();o.frequency.value=f;o.connect(swell);o.start()}
 }catch{sound=false;audioOff()}
}
function cue(f=440){if(!sound||!context)return;let a=context,t=a.currentTime,o=a.createOscillator(),g=a.createGain();o.frequency.value=f;g.gain.value=.0001;g.gain.exponentialRampToValueAtTime(.18,t+.075);g.gain.exponentialRampToValueAtTime(.0001,t+1.6);o.connect(g).connect(bus);o.start();o.stop(t+1.7)}
function setSound(v){sound=v;audioOn();$('#sound').setAttribute('aria-pressed',sound);if(sound)cue()}
$('#sound').onclick=()=>setSound(!sound);
$('#settings').onclick=settings;
$('#lang').onclick=()=>{lang=tr('es','en');set('f2_lang',lang);render()};
panel.onchange=e=>{
 let v=e.target.checked?1:0;
 switch(e.target.id){
 case 'simple':small=!!v;set('rs.simple',v);break;
 case 'large':large=!!v;set('f2_font_large',v);break;
 case 'reduce':reduce=!!v;set('rs.reduce',v);break;
 case 'remember':historyOn=!!v;set('rs.history',v);break;
 case 'audio':setSound(!!v);return;
 case 'amb':ambience=Number(e.target.value);set('rs.ambience',ambience);setSound(true);$('#audio').checked=sound;return;
 default:return
 }render()
};
const phases=()=>tr(['Notice','Hold','Anchor','Integrate'],['Notar','Sostener','Anclar','Integrar']);
const number=()=>[0,0,0,1,2,2,2,3,3,3][step];
function layout(){
 document.documentElement.lang=lang;$('#lang').textContent=lang.toUpperCase();$('#lang').ariaLabel=tr('Cambiar a español','Switch to English');$('#sound').ariaLabel=tr('Sound','Sonido');$('#sound').setAttribute('aria-pressed',sound);$('#settings').ariaLabel=tr('Settings','Ajustes');$('#close').ariaLabel=tr('Close','Cerrar');
 const classes=['arrival','choose','water','water','anchor','anchor','water','pair','journal','arrival'];
 document.body.className=classes[step]+(small?' simple':'')+(large?' large':'')+(quiet()?' still':'');
 document.body.dataset.step=step;
 foot.innerHTML='<div class="steps">'+phases().map((v,i)=>i===number()?'<b>'+v+'</b>':'<span>'+v+'</span>').join('<i></i>')+'</div>'+(step&&step<9?act('end',tr('End','Salir')):act('about',tr('How it works','Cómo funciona')+' ↗'));
 $('.mark').innerHTML=step&&step<9?act('back','← '+tr('Back','Volver')):brand;
}
const brand=$('.mark').innerHTML;
function paintScreen(){
 let water=[2,3,6].includes(step),coastal=step===0||step===9;
 canvas.hidden=small||!(water||coastal);
 if(canvas.hidden){lastScene=scene();return;}
 if(water){
  canvas.style.filter='none';canvas.style.transform='none';
  convergence.reset();convergence.show(elapsed,quiet());return
 }
 lastScene=scene();paint(lastScene,water);
 canvas.style.filter=water?'hue-rotate('+((index+1)*9%45+(zone+1)*3)+'deg)':'';
 canvas.style.transform='';
}
function drift(now){
 if(step!==2&&step!==3||quiet())return;
 if(!dialog.open&&!document.hidden){
  if(stamp!==null)elapsed+=Math.max(0,now-stamp)*.65;
  stamp=now;convergence.show(elapsed,false)
 }else stamp=null;
 frame=requestAnimationFrame(drift)
}
function startStep(n){
 if(n!==step){releaseHarmony();if(!([2,3].includes(n)&&[2,3].includes(step)))elapsed=0;phase='';paused=false}
 step=n;render();window.scrollTo(0,0);
}
const chooseIds=[0,5,10,15,6,20],tileColors=['#ffd2ad','#ccc8ff','#b4dfd4','#f9bdce','#f4dc86','#bddbf3'];
function placeWords(){
 const words=[feeling(),step===6&&(quality()||truth)].filter(Boolean);
 const layer=document.createElement('div');layer.id='threadWords';
 if(words.some(v=>v.length>16)||small||large)layer.className='extended';
 words.forEach((word,k)=>{
  const label=document.createElement('span');
  label.className='threadWord';label.textContent=word;layer.append(label)
 });
 document.body.append(layer)
}
function render(){
 $('#threadWords')?.remove();
 stopMic();cancelAnimationFrame(frame);stamp=null;layout();
 let title=tr('What are you <br><em>holding</em> right now?','¿Qué estás <br><em>sosteniendo</em> ahora?'),kicker='<div class="kicker">0'+(number()+1)+' &nbsp; / &nbsp; '+phases()[number()]+'</div>',html='';
 switch(step){
 case 0:case 9:
 html='<div><h1>'+(step===0?title:tr('Take your <em>time.</em>','Tómate tu <em>tiempo.</em>'))+'</h1><p>'+(step===0?tr('Make room for two things to be true.','Hay espacio para dos verdades.'):tr('You can return whenever you like.','Puedes volver cuando quieras.'))+'</p>'+next(step===0?tr('Begin','Comenzar'):tr('Begin again','Volver a empezar'),'begin')+'</div>';break;
 case 1:
 html='<div><h1>'+title.replaceAll('<em>','').replaceAll('</em>','')+'</h1><p>'+tr('Choose a feeling or use your own words.','Elige una sensación o usa tus propias palabras.')+'</p><div class="alt">'+next(tr('Use my own words','Usar mis palabras'),'custom')+act('more',tr('All feelings','Todas las sensaciones'))+'</div></div><div class="tiles">'+chooseIds.map((id,i)=>'<button data-go="feel:'+id+'" style="background:'+tileColors[i]+'">'+tiles[i]+safe(CONTRACTIONS[lang][id])+'</button>').join('')+'</div>';break;
 case 2:case 3:
 html=kicker+'<h1>'+(step===2?tr('Notice what’s here.','Nota lo que hay.'):tr('Stay with <em>this feeling.</em>','Quédate con <em>esta sensación.</em>'))+'</h1><div class="lower"><p>'+(step===2?tr('Nothing to fix.','No hace falta cambiarlo.'):tr('Where do you feel it in your body?','¿En qué parte del cuerpo lo sientes?'))+'</p>'+(step===3?act('zones',zone<0?tr('Choose a place (optional)','Elegir una zona (opcional)'):BODY_ZONES[lang][zone]+' ✓','zone'):'')+next()+'</div>';break;
 case 4:
 html=kicker+'<h1>'+tr('What’s also true?','¿Qué más es cierto?')+'</h1><p>'+tr('Alongside','Junto a')+' <em>“'+safe(feeling())+'”</em></p><textarea id="truth" maxlength="100" placeholder="'+tr('Something I know from experience…','Algo que sé por experiencia…')+'" aria-label="'+tr('Another truth','Otra verdad')+'">'+safe(truth)+'</textarea><div class="row">'+act('suggest',tr('Show an example','Ver un ejemplo'))+act('skip',tr('Leave open','Dejar abierto'))+'</div>'+next();break;
 case 5:
 html=kicker+'<h1>'+tr('What would help?','¿Qué te ayudaría?')+'</h1><p>'+tr('Choose a quality to breathe with, or skip.','Elige una cualidad para acompañar la respiración o continúa sin elegir.')+'</p><div class="qualities">'+FREQUENCIES[lang].map((v,i)=>act('tone:'+i,v.name)).join('')+'</div><p id="hint">'+(tone<0?'':FREQUENCIES[lang][tone].hint)+'</p>'+next(tr('Begin breathing','Comenzar a respirar'))+act('skip',tr('Skip breathing','Omitir respiración'));break;
 case 6:
 html='<div class="kicker" id="count"></div><h1 aria-live="polite"></h1><div class="lower"><p>'+(quality()||truth?tr('Hold both together in your mind.','Mantén ambas experiencias juntas en la mente.'):tr('Keep this feeling in mind.','Mantén esta sensación en la mente.'))+'</p><div class="row">'+act('pause',paused?tr('Resume','Reanudar'):tr('Pause','Pausa'),'zone')+act('skip',tr('Skip','Omitir'))+'</div></div>';break;
 case 7:
 html=kicker+'<h1>'+(truth?tr('Both can be true.','Ambas pueden ser ciertas.'):tr('Room for what’s here.','Espacio para lo que hay.'))+'</h1><p>'+tr('What do you notice now?','¿Qué notas ahora?')+'</p><div class="circles">'+[feeling(),truth||quality()||tr('Still open','Sigue abierto')].map(v=>'<div><span class="'+(v.length>40?'long':'')+'">'+safe(v)+'</span></div>').join('')+'</div>'+next(tr('Reflect','Reflexionar'))+act('edit',tr('Change my words','Cambiar mis palabras'));break;
 case 8:
 html=kicker+'<h1>'+tr('What will you carry with you?','¿Qué te llevas de aquí?')+'</h1><textarea maxlength="500" id="note" placeholder="'+tr('Optional reflection…','Reflexión opcional…')+'" aria-label="'+tr('Reflection','Reflexión')+'">'+safe(note)+'</textarea><p>'+ (historyOn?tr('Your last reflection will be saved on this device.','Tu última reflexión se guardará en este dispositivo.'):tr('This reflection won’t be saved.','Esta reflexión no se guardará.'))+'</p>'+next(tr('Return','Volver'),'finish');break
 }
 main.innerHTML=html;
 if(step===0||step===9){
 const btn=document.createElement('button');btn.id='coast';btn.dataset.go='gallery';btn.textContent=coast(scene())+(locked<0?' ▾':' ✓');main.append(btn)
 }
 if(step===5)markTone();
 if(step===6)main.insertAdjacentHTML('beforeend','<div class="progressDots" aria-hidden="true"><i></i><i></i><i></i></div>');
 if(step===4||step===8){
 let input=$('textarea');input.oninput=()=>{if(step===4)truth=input.value;else note=input.value};
 if(window.SpeechRecognition||window.webkitSpeechRecognition){input.insertAdjacentHTML('afterend',act('speak',tr('Dictate','Dictar'),'voice'))}
 }
 if([2,3,6].includes(step))placeWords();
 paintScreen();
 if(step===6)tick(performance.now());
 if((step===2||step===3)&&!quiet())drift(performance.now());
 if(!dialog.open){main.tabIndex=-1;main.focus({preventScroll:true})}
}
function markTone(){document.querySelectorAll('.qualities button').forEach((b,i)=>b.setAttribute('aria-pressed',i===tone))}
function stopMic(){if(mic){let active=mic;mic=null;active.abort()}}
function dictate(){
 close();stopMic();const input=$('textarea'),button=$('.voice');
 try{const r=mic=new (window.SpeechRecognition||window.webkitSpeechRecognition)();r.lang=tr('en-AU','es-CL');button.textContent=tr('Listening…','Escuchando…');
 r.onresult=e=>{if(mic!==r)return;input.value=(input.value+' '+e.results[0][0].transcript).trim().slice(0,input.maxLength);input.oninput()};
 r.onend=()=>{if(mic===r){mic=null;button.textContent=tr('Dictate','Dictar')}};
 r.onerror=()=>{if(mic===r){mic=null;button.textContent=tr('Try again or type','Intenta de nuevo o escribe')}};r.start()
 }catch{button.textContent=tr('Type instead','Escribe aquí');mic=null}
}
function clearSession(){index=zone=tone=-1;truth=note=custom=''}
function select(i,v=''){clearSession();index=i;custom=v;close();startStep(2)}
function finish(){
 if(historyOn){
 set('f2_sessions_log',JSON.stringify([...entries(),{contraction:feeling(),zone:BODY_ZONES[lang][zone]||'',frequency:quality(),ts:Date.now()}].slice(-30)));
 if(note.trim())set('f2_thread',note.trim());set('f2_sessions',+read('f2_sessions',0)+1)
 }
 clearSession();startStep(9)
}
function breath(ms){
 const i=Math.floor(ms/12400),t=ms%12400;
 const part=t<5000?0:t<6200?1:t<11700?2:3;
 const frac=part===0?t/5000:part===1?1:part===2?1-(t-6200)/5500:0;
 return {i,part,frac}
}
function tick(now){
 if(step!==6)return;
 if(!paused&&!dialog.open&&!document.hidden){
 if(stamp!==null)elapsed+=Math.max(0,now-stamp);stamp=now
 }else stamp=null;
 if(elapsed>=37200){cue(587.33);startStep(7);return}
 const {i,part,frac}=breath(elapsed),msg=paused?tr('Paused','En pausa'):tr(['Breathe in','Hold','Breathe out','Rest'],['Inhala','Sostén','Exhala','Descansa'])[part];
 if($('main h1').textContent!==msg){$('main h1').textContent=msg;$('#count').textContent=tr('Breath ','Respiración ')+(i+1)+' / 3'}
 if(phase!==i+'-'+part){
  phase=i+'-'+part;if(part===0||part===2)cue(part?220:293.665);
 }
 document.querySelectorAll('.progressDots i').forEach((dot,j)=>{if(dot.dataset.active!==String(i===j))dot.dataset.active=String(i===j)});
 score(elapsed,frac);
 if(!small)convergence.show(elapsed,quiet());
 frame=requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange',()=>{stamp=null;if(document.hidden){stopMic();context?.suspend()}else{context?.resume();refresh()}});
function refresh(){if((step===0||step===9)&&lastScene!==scene())render()}
setInterval(refresh,60000);
let resize;
window.addEventListener('resize',()=>{clearTimeout(resize);resize=setTimeout(()=>{if(!canvas.hidden){paintScreen();if(step===6)stamp=null}},180)});
pref.onchange=()=>render();
document.addEventListener('click',e=>{
 let button=e.target.closest('[data-go]');if(!button)return;
 const [id,arg]=button.dataset.go.split(':'),i=Number(arg);
 switch(id){
 case 'begin':clearSession();startStep(1);break;
 case 'back':startStep(step-1);break;
 case 'end':clearSession();startStep(0);break;
 case 'next':if(step===4)truth=truth.trim();startStep(step+1);break;
 case 'finish':finish();break;
 case 'edit':startStep(4);break;
 case 'pause':paused=!paused;stamp=null;button.textContent=paused?tr('Resume','Reanudar'):tr('Pause','Pausa');break;
 case 'skip':if(step===4)truth='';startStep(step===4?5:7);break;
 case 'gallery':gallery();break;
 case 'lock':locked=i;set('rs.lock',i);small=false;set('rs.simple',0);close();render();break;
 case 'feel':select(i);break;
 case 'custom':modal(tr('In your words','Con tus palabras'),'<input maxlength="80" id="own" placeholder="'+tr('What’s here?','¿Qué sientes?')+'">'+next(null,'own'));$('#own').focus();break;
 case 'own':if($('#own').value.trim())select(-1,$('#own').value.trim());else $('#own').focus();break;
 case 'more':modal(tr('All feelings','Sensaciones'),'<div class="list">'+CONTRACTIONS[lang].map((v,j)=>act('feel:'+j,v)).join('')+'</div>');break;
 case 'zones':modal(tr('Where do you feel it?','¿Dónde lo sientes?'),'<div class="list">'+[...BODY_ZONES[lang],tr('Not sure','No sé')].map((v,j)=>act('zone:'+j,v)).join('')+'</div>');break;
 case 'zone':zone=i===7?-1:i;close();render();break;
 case 'tone':tone=tone===i?-1:i;markTone();$('#hint').textContent=quality()?FREQUENCIES[lang][tone].hint:'';cue(320+i*32);return;
 case 'suggest':modal(tr('Only if it fits','Solo si te sirve'),'<p id="example">'+safe(POLARITY_SEEDS[lang][feeling()]||tr('I can take this one moment at a time.','Puedo ir paso a paso.'))+'</p>'+act('accept',tr('Use these words','Usar estas palabras'),'wide'));break;
 case 'accept':truth=$('#example').textContent;close();render();break;
 case 'history':historyView();break;
 case 'clear':modal(tr('Clear saved sessions and reflection?','¿Borrar las sesiones y la reflexión?'),act('confirm',tr('Clear','Borrar'),'wide'));break;
 case 'confirm':set('f2_sessions_log','[]');set('f2_thread','');set('f2_sessions',0);historyView();break;
 case 'about':modal(tr('How it works','Cómo funciona'),'<p>'+tr('Name a feeling. Notice where you feel it. Find something else that feels true, then try holding both together.','Nombra una sensación. Nota dónde la sientes. Encuentra otra cosa que también sea cierta e intenta sostener ambas.')+'</p><p>'+tr('Use your own breathing rhythm or follow three guided breaths. You can skip any cue.','Respira a tu ritmo o sigue tres respiraciones guiadas. Puedes omitir cualquier indicación.')+'</p>');break;
 case 'speak':modal(tr('Browser dictation','Dictado del navegador'),'<p>'+tr('Your browser may send audio to its speech provider. You can type instead.','Tu navegador puede enviar audio a su proveedor de voz. También puedes escribir.')+'</p>'+act('dictate',tr('Start dictation','Iniciar dictado'),'wide'));break;
 case 'dictate':dictate();break
 }
 if(step!==6&&['begin','next','feel','finish','zone'].includes(id))cue()
});
render();
// offline
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./service-worker.js').catch(()=>{});
