'use strict';
const $=s=>document.querySelector(s), home=$('main'), session=$('#session'), dialog=$('dialog'), panel=$('#panel'), controls=$('#controls'), feedback=$('#feedback'), heading=$('#orb h2');
const scenes=[
 ['Blue Mountains','#95bfd3','#ffcf8d','#947e8a','#113847','gum'],
 ['Still Water','#b7dedc','#ffeac7','#668e98','#204353','lake'],
 ['Alpine Dawn','#bbcee9','#ffe3d1','#8983a4','#333654','snow'],
 ['Golden Dunes','#f2d6ad','#ffd28d','#cb8360','#873e39','dune'],
 ['Southern Ocean','#abd5e4','#dfeddd','#5097af','#155068','sea'],
 ['Pine Hollow','#c7dace','#f4ecc9','#86a094','#224940','pine'],
 ['Island Mist','#d4c6ec','#f8dbd5','#888ac0','#353865','isles'],
 ['Amber Hills','#f2ceac','#ffebad','#bf904f','#70452e','hill'],
 ['Quiet Inlet','#a5cad2','#ffe2b6','#6a9b9c','#234f55','fjord'],
 ['Rose Valley','#f6c9c5','#ffdec5','#bc8388','#6a394d','peak'],
 ['Reed Beds','#d9dfbd','#f6dd97','#929565','#444e36','reed'],
 ['Cloud Forest','#b2d5ce','#e8e8cc','#679f90','#14494c','forest'],
 ['Violet Ranges','#cebde1','#fbd7be','#997d9d','#503a65','snow'],
 ['Coral Bay','#a5dfe0','#ffd0ae','#4aa3a0','#235769','isles']
];
const read=(key,def)=>{try{return JSON.parse(localStorage.getItem('see5.'+key))??def}catch{return def}};
function save(key,v){try{localStorage.setItem('see5.'+key,JSON.stringify(v))}catch{}}
function day(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
let first=read('first',day()),locked=read('locked',null),minimal=read('minimal',false),audio=read('sound',false),minutes=read('minutes',5),speed=read('speed',7),shown=-1;
save('first',first);
function daily(){return ((day()-first)%14+14)%14}
function landscape(force=false){
 const i=locked??daily();
 $('#scene span').textContent=scenes[i][0];
 $('#scene').setAttribute('aria-label',scenes[i][0]+(locked===null?' · Daily rotation':' · Locked')+' · Choose landscape');
 $('#scene path').setAttribute('d',locked===null?'M8 10V7a4 4 0 0 1 8 0M12 14v3':'M8 10V7a4 4 0 0 1 8 0v3M12 14v3');
 if(!minimal&&!home.hidden&&(force||shown!==i)){render(i);shown=i}
}
function apply(){document.body.classList.toggle('minimal',minimal);landscape(true)}
apply();
setInterval(()=>landscape(),60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)landscape();else stopMic()});
window.addEventListener('pageshow',()=>landscape());
let resizeTimer;
window.onresize=()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(!home.hidden)landscape(true);else if(!minimal)draw()},140)};
function button(parent,label,click,cls=''){
 const el=document.createElement('button');el.textContent=label;el.onclick=click;el.className=cls;parent.append(el);return el
}
function openPanel(title,html){
 $('#title').textContent=title;panel.innerHTML=html;
 if(!dialog.open)dialog.showModal();dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog){let b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}};
function gallery(){
 openPanel('Landscapes','<p>Choose a favourite to lock it on this device. Daily rotation follows your local date.</p>');
 const choose=i=>{locked=i;save('locked',i);minimal=false;save('minimal',false);dialog.close();apply()};
 button(panel,'Daily rotation · '+scenes[daily()][0],()=>choose(null),'primary').setAttribute('aria-pressed',locked===null);
 panel.insertAdjacentHTML('beforeend','<div class="gallery"></div>');
 scenes.forEach(([name,sky,sun,far,near],i)=>{
  let el=button($('.gallery'),name,()=>choose(i));el.setAttribute('aria-pressed',locked===i);
  el.insertAdjacentHTML('afterbegin','<i style="background:linear-gradient('+[sky,sun,far,near].join(',')+')"></i>')
 })
}
$('#scene').onclick=gallery;
$('#settings').onclick=()=>{
 openPanel('Practice settings','<label class="row">Minimalist mode<input id="plain" type="checkbox"></label><p>Hide the landscape and moving light. Keep the same practices.</p><label class="row">Gentle chimes<input id="chimes" type="checkbox"></label>');
 $('#plain').checked=minimal;$('#plain').onchange=e=>{minimal=e.target.checked;save('minimal',minimal);apply()};
 $('#chimes').checked=audio;$('#chimes').onchange=()=>toggleAudio();
 button(panel,'Landscapes · '+(locked===null?'Daily rotation':scenes[locked][0]),gallery,'row');
 button(panel,'Practice guide',guide,'row');
 panel.insertAdjacentHTML('beforeend','<p>Preferences stay in this browser. See does not save practice notes.</p><nav><a href="/">Home</a><a href="/collection/">Collection</a><a href="/tone_comics/">Comics</a><a href="/about/">About</a></nav>')
};
const tabs=[...document.querySelectorAll('footer button')],names=['Noting','Anchor','Guided noting','Verbal noting','Storm'];
function select(i){
 current=i;tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j));
 $('section p').textContent=['Notice sense, feeling tone and emotion.','Feel the breath coming and going.','Let a gentle prompt guide your attention.','Say what you notice as it happens.','Name each change as it comes.'][i];
 $('#start span').textContent='Begin '+names[i].toLowerCase()
}
tabs.forEach((t,i)=>t.onclick=()=>select(i));
function guide(){
 openPanel('Practice guide','<div class="cards"></div>');
 [['#d3c6ff','Noting','Sense, feeling tone and emotion','<use href="#eye" transform="translate(100 70)"/>'],...modes].forEach(([bg,n,t,art],i)=>{
  const el=button($('.cards'),'',()=>{dialog.close();select(i);start()});
  el.style.background=bg;el.innerHTML='<svg aria-hidden="true" viewBox="0 0 200 140">'+art+'</svg><b>'+n+'</b><span>'+t+'</span>'
 })
}
$('#guide').onclick=guide;
let ac;
function chime(freq=440){
 if(!audio)return;
 try{ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume().catch(()=>{});
 const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
 o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.065,t+.045);g.gain.exponentialRampToValueAtTime(.0001,t+1.8);
 o.connect(g).connect(ac.destination);o.start();o.stop(t+1.9)}catch{}
}
function toggleAudio(){audio=!audio;save('sound',audio);$('#sound').textContent=audio?'Sound on':'Sound off';if(audio)chime();else if(ac){ac.close();ac=null}}
$('#sound').onclick=toggleAudio;
let timer,rec,run=0;
function stopMic(){if(rec){const old=rec;rec=null;old.abort();if($('#mic'))$('#mic').textContent='Speak'}}
function reset(){run++;clearInterval(timer);stopMic();controls.replaceChildren();feedback.textContent=''}
function end(){reset();session.hidden=true;home.hidden=false;landscape(true);$('#start').focus({preventScroll:true});window.scrollTo(0,0)}
$('#exit').onclick=end;
window.onkeydown=e=>{if(e.key==='Escape'&&!dialog.open&&!session.hidden)end()};
function enter(){
 reset();session.classList.toggle('noting',current===0);home.hidden=true;session.hidden=false;$('#label').textContent=names[current];$('#sound').textContent=audio?'Sound on':'Sound off';
 if(!minimal)draw();chime();window.scrollTo(0,0)
}
function promptText(title,hint=''){
 heading.textContent=title;controls.replaceChildren();feedback.textContent='';
 if(hint){let p=document.createElement('p');p.textContent=hint;controls.append(p)}
 heading.focus({preventScroll:true})
}
const action=(txt,fn,cls='')=>button(controls,txt,fn,cls);
let lightResponse;
controls.addEventListener('click',e=>{
 if(current!==0 || minimal || !e.target.closest('button') || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const light=$('#orb canvas');
 lightResponse?.cancel();
 lightResponse=light.animate?.([
  {filter:'brightness(1)'},
  {filter:'brightness(1.42) saturate(1.22) hue-rotate(18deg)',offset:.26},
  {filter:'brightness(1)'}
 ],{duration:520,easing:'ease-out'});
},true);
function noting(notes=[]){
 let i=notes.length;
 if(i===3){promptText('Noted',notes.join(' · '));action('Note again',()=>noting(),'action');return}
 promptText(['Sense','Feeling tone','Emotion'][i],['What stands out?','How does it feel?','What else is present?'][i]);
 for(let v of [SENSE_DOORS.en,VEDANA.en,[...EMOTIONS.en,'Nothing clear']][i]){
  let el=action(v,()=>{chime(390+70*i);noting([...notes,v])});
  if(!i)el.insertAdjacentHTML('afterbegin',SENSE_ICONS[v])
 }
 if(i)action('Back',()=>noting(notes.slice(0,-1)))
}
function anchor(){
 promptText('Breath','Feel the breath at its natural pace.');
 action('Here',()=>{heading.textContent='Here';feedback.textContent='Breathing in, breathing out.';chime()},'action');
 action('Mind wandered',()=>{heading.textContent='Return';feedback.textContent='Notice the next breath.';chime(330)})
}
function setup(){
 openPanel('Guided noting','<p>Follow the prompts for sense, feeling tone and emotion.</p><p>Duration</p><div class="group" id="duration"></div><p>Prompt pace</p><div class="group" id="pace"></div>');
 function group(sel,values,labels,val,change){
  const group=$(sel);values.forEach((v,i)=>{let el=button(group,labels[i],()=>{change(v);for(let b of group.children)b.setAttribute('aria-pressed',b===el)});el.setAttribute('aria-pressed',val===v)})
 }
 group('#duration',[1,5,10],['1 min','5 min','10 min'],minutes,v=>save('minutes',minutes=v));
 group('#pace',[12,7,4],['Slow','Medium','Fast'],speed,v=>save('speed',speed=v));
 button(panel,'Begin practice',()=>{dialog.close();enter();guided()},'primary')
}
function guided(){
 let until=Date.now()+minutes*60000,prev=-1;
 function tick(){
  const left=Math.max(0,Math.ceil((until-Date.now())/1000)),step=Math.floor((minutes*60-left)/speed);
  if(!left){clearInterval(timer);promptText('Complete');chime(660);action('Again',guided,'action');action('Finish',end);return}
  if(step!==prev){if(prev!==-1)chime(440+step%3*55);prev=step;promptText(['Sense','Feeling tone','Emotion'][step%3],['What stands out?','Pleasant, unpleasant or neutral?','Is an emotion present?'][step%3])}
  feedback.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
 }
 tick();timer=setInterval(tick,250)
}
function verbal(){
 promptText('Note aloud','Say a word, or type it below.');
 const input=document.createElement('input');input.placeholder='What do you notice?';input.setAttribute('aria-label','Observation');input.autocomplete='off';input.maxLength=240;controls.append(input);
 function note(){stopMic();const text=input.value.trim();heading.textContent='Noted';feedback.textContent=text;input.value='';chime()}
 input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)note()};
 action('Noted',note,'action');
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(SR){
  const privacy=document.createElement('small');privacy.textContent='Speak uses browser dictation, which may send audio to its provider.';privacy.style.width='100%';privacy.style.display='block';privacy.style.order='3';controls.append(privacy);
  const mic=action('Speak',()=>{
   if(rec){stopMic();feedback.textContent='';return}
   try{
    const r=rec=new SR();r.lang=navigator.language||'en-AU';r.continuous=false;
    r.onresult=e=>{if(rec===r){input.value=e.results[0][0].transcript;note()}};
    r.onerror=()=>{if(rec===r)feedback.textContent='Speech unavailable. Type a note or tap Noted.'};
    r.onend=()=>{if(rec===r){rec=null;mic.textContent='Speak'}};
    r.start();mic.textContent='Stop listening';feedback.textContent='Listening…'
   }catch{rec=null;feedback.textContent='Type a note or tap Noted.'}
  });mic.id='mic';
 }
}
function storm(){
 let i=0,watch=false;
 promptText(STORM_CYCLE[i],'Tap to release, or watch the words change.');
 function next(){heading.textContent=STORM_CYCLE[++i%STORM_CYCLE.length];chime(330+i%4*55)}
 action('Release',next,'action');const auto=action('Watch',()=>{watch=!watch;auto.textContent=watch?'Pause':'Watch';clearInterval(timer);if(watch)timer=setInterval(next,3500)})
}
function start(){if(current===2)return setup();enter();[noting,anchor,guided,verbal,storm][current]()}
$('#start').onclick=start;
if('serviceWorker' in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./service-worker.js').catch(()=>{});
