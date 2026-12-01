/* Optional First Light: original construction timings, complete identity at t0. */
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const DURATION=16200;
const marks=[...document.querySelectorAll('[data-sovereign-mark]')];
const rayAngles=[0,18,42,67,90,112,139,161,180,204,229,252,270,293,318,341];
const rayLengths=[70,38,56,30,78,42,62,34,66,46,74,36,82,40,58,32];
const raySpeeds=[1.31,1.87,1.09,2.17,1.43,1.73,1.19,2.31,1.57,1.01,1.97,1.27,1.69,2.09,1.13,1.79];
const sparkAngles=[12,73,137,196,258,326];
function content(){
 const images=['blade','hilt','handle','triskelion'].map(name=>`<img class="hs-sword-construction-mark hs-sword-${name}-mark" src="/tone_sovereign/sword-mark.png" alt="">`).join('');
 const rays=rayAngles.map((angle,index)=>`<span class="hs-tip-ray" style="--ray-angle:${angle}deg;--ray-length:${rayLengths[index]}px;--ray-speed:${raySpeeds[index]}s;--ray-delay:-${(index*.17).toFixed(2)}s"></span>`).join('');
 const sparks=sparkAngles.map((angle,index)=>`<span class="hs-tip-spark" style="--spark-angle:${angle}deg;--spark-distance:${28+index*7}px;--spark-speed:${(1.37+index*.29).toFixed(2)}s;--spark-delay:-${(index*.41).toFixed(2)}s"></span>`).join('');
 return `<div class="hs-gold-wash"></div><div class="hs-sun-rays"></div>${images}<img class="hs-sword-mark" src="/tone_sovereign/sword-mark.png" alt=""><div class="hs-ring-trace"></div><div class="hs-ring-leading-star-orbit"><span class="hs-ring-leading-star"></span></div><div class="hs-blade-current"></div><div class="hs-travelling-star"></div><div class="hs-tip-star"><span class="hs-tip-core"></span>${rays}${sparks}</div>`;
}
for(const mark of marks){
 const layer=mark.querySelector('.hs-animation');
 const replay=mark.querySelector('[data-sovereign-replay]');
 const finish=mark.querySelector('[data-sovereign-finish]');
 const status=mark.querySelector('[data-sovereign-status]');
 const stage=mark.querySelector('.hs-mark-stage');
 if(!layer||!stage)continue;
 layer.innerHTML=content();
 let inView=false,acknowledged=false,elapsed=0,last=0,frame=0,ackTimer=0,leaving=false,finished=false,wasActive=false;
 mark.dataset.ceremonyState='idle';mark.dataset.active='false';
 function mode(){
  if(reduced.matches)return 'reduced';
  if(document.hidden||leaving)return 'background';
  if(document.body.dataset.motion)return document.body.dataset.motion;
  try{if(localStorage.getItem('coherence-house-light-paused')==='true')return 'paused';}catch{}
  return 'running';
 }
 function permitted(){
  return mode()==='running'&&inView&&stage.getClientRects().length>0;
 }
 function cancelAcknowledgement(){
  clearTimeout(ackTimer);ackTimer=0;stage.classList.remove('house-identity-light');
 }
 function updateStatus(message){
  if(status&&status.textContent!==message)status.textContent=message;
 }
 function stop({manual=false}={}){
  const returnFocus=manual||document.activeElement===finish;
  cancelAnimationFrame(frame);frame=0;last=0;finished=true;
  mark.dataset.ceremonyState='idle';mark.dataset.active='false';
  sync();
  if(returnFocus&&replay&&!replay.hidden)replay.focus({preventScroll:true});
  document.dispatchEvent(new CustomEvent('house:ceremonyfinish',{detail:{elapsed,manual}}));
 }
 function tick(now){
  frame=0;
  if(!permitted()){last=0;return;}
  if(last)elapsed+=now-last;
  last=now;
  if(elapsed>=DURATION){stop();return;}
  frame=requestAnimationFrame(tick);
 }
 function start(){
  if(mode()!=='running')return;
  cancelAnimationFrame(frame);frame=0;elapsed=0;last=0;finished=false;
  cancelAcknowledgement();
  mark.dataset.ceremonyState='idle';
  // Restart only the mark construction; heading, links and controls stay usable.
  void layer.offsetWidth;
  mark.dataset.ceremonyState='playing';
  if(!inView)stage.scrollIntoView({block:'nearest',behavior:'instant'});
  sync();
 }
 function sync(){
  const motion=mode();
  if(motion==='reduced'){
   cancelAnimationFrame(frame);frame=0;last=0;
   mark.dataset.ceremonyState='idle';
  }
  const playing=mark.dataset.ceremonyState==='playing';
  const active=playing&&permitted();
  if(wasActive&&!active&&last){elapsed+=Math.min(100,performance.now()-last);last=0;}
  mark.dataset.active=String(active);
  if(active&&!wasActive){
   // hidden panes cancel CSS animations. Seek their recreated timelines to the
   // active-time clock, preserving the original construction rather than replaying.
   for(const animation of layer.getAnimations({subtree:true}))animation.currentTime=elapsed;
  }
  wasActive=active;
  if(replay){
   replay.hidden=motion==='reduced';
   replay.disabled=motion!=='running'||playing;
   replay.title=motion==='paused'?'Resume animation with the shared control to watch First Light.':'Watch the original 16.2-second construction, without sound.';
  }
  if(finish){finish.hidden=!playing;finish.disabled=false;}
  if(motion==='reduced')updateStatus('Still identity · reduced motion.');
  else if(playing)updateStatus(active?'First Light is playing without sound.':motion==='paused'?'First Light is paused. Resume animation or finish when you wish.':'First Light is paused while the emblem is out of view.');
  else updateStatus(finished?'Full identity shown.':'The original First Light is optional and silent.');
  // Missed decorative acknowledgements are not replayed after pause or a hidden pane.
  if(inView&&!acknowledged){
   acknowledged=true;
   if(motion==='running'&&!playing){
    stage.classList.add('house-identity-light');
    ackTimer=setTimeout(cancelAcknowledgement,420);
   }
  }
  if(motion!=='running'||!inView)cancelAcknowledgement();
  if(!active){cancelAnimationFrame(frame);frame=0;last=0;return;}
  if(!frame)frame=requestAnimationFrame(tick);
 }
 const intersection=new IntersectionObserver(entries=>{inView=entries[0].isIntersecting&&entries[0].intersectionRatio>=.12;sync();},{threshold:.12});intersection.observe(stage);
 const motionObserver=new MutationObserver(sync);motionObserver.observe(document.body,{attributes:true,attributeFilter:['data-motion','data-collection-view']});
 reduced.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);document.addEventListener('house:collectionchange',sync);
 replay?.addEventListener('click',start);
 finish?.addEventListener('click',()=>stop({manual:true}));
 document.addEventListener('house:motionchange',sync);
 addEventListener('pagehide',()=>{leaving=true;sync();});
 addEventListener('pageshow',()=>{leaving=false;sync();});
 sync();
}
