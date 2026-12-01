/* A deliberate companion choice; native screenshots, ordinary browser routes. */
const companions={
 recall:{name:'Tone Recall',short:'Recall',purpose:'When you want to return to a tone you choose.',image:'/assets/house/previews/recall-native.webp',width:351,height:760,alt:'Tone Recall’s real iPhone Tune screen, from the prepared App Store screenshot set.',open:'/tone/try/#instrument',about:'/tone/'},
 steady:{name:'Tone Steady',short:'Steady',purpose:'When a moment asks for space before your response.',image:'/assets/house/previews/steady-native.webp',width:351,height:760,alt:'Tone Steady’s real iPhone breathing screen, from the prepared App Store screenshot set.',open:'/tone-steady/try/#steady-instrument',about:'/tone-steady/'},
 ritual:{name:'Tone Ritual',short:'Ritual',purpose:'When you want to give an intention a small, ordinary form.',image:'/assets/house/previews/ritual-native.webp',width:351,height:759,alt:'Tone Ritual’s real iPhone Today’s Acts screen, from the prepared App Store screenshot set.',open:'/tone-ritual/try/#web-ritual',about:'/tone-ritual/'}
};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
for(const section of document.querySelectorAll('[data-companion-section]')){
 const controls=section.querySelector('[data-companion-controls]');
 const preview=section.querySelector('[data-companion-preview]');
 const image=section.querySelector('[data-companion-image]');
 const name=section.querySelector('[data-companion-name]');
 const purpose=section.querySelector('[data-companion-purpose]');
 const open=section.querySelector('[data-companion-open]');
 const about=section.querySelector('[data-companion-about]');
 const status=section.querySelector('[data-companion-status]');
 const fallback=[...section.querySelectorAll('[data-companion-fallback]')];
 const buttons=[...section.querySelectorAll('button[data-companion]')];
 if(!controls||!preview||!image||!name||!purpose||!open||!about||!buttons.length)continue;
 let request=0,selected=null,animation=null,visible=false;
 const decoded=new Map();
 function canAnimate(){return !reduced.matches&&!document.hidden&&visible&&!['paused','reduced','background'].includes(document.body.dataset.motion)&&preview.getClientRects().length>0;}
 function stop(){animation?.cancel();animation=null;}
 function decode(key){
  if(!decoded.has(key)){
   const candidate=new Image();candidate.src=companions[key].image;
   const ready=candidate.decode().then(()=>{if(!candidate.naturalWidth)throw Error('Image unavailable');return candidate;});
   decoded.set(key,ready);ready.catch(()=>decoded.delete(key));
  }
  return decoded.get(key);
 }
 async function choose(key,announce=true){
  if(!companions[key])return;
  const ticket=++request;stop();
  if(key===selected)return;
  try{await decode(key);}catch{
   if(ticket===request&&status&&announce)status.textContent='This preview could not load. Existing app links remain available.';
   // Preserve the last useful choice; the original articles remain on initialization failure.
   return;
  }
  if(ticket!==request)return;
  const item=companions[key];
  image.src=item.image;image.alt=item.alt;image.width=item.width;image.height=item.height;
  name.textContent=item.name;purpose.textContent=item.purpose;
  open.href=item.open;open.textContent=`Try ${item.short} in your browser`;
  about.href=item.about;about.textContent=`About ${item.short} & iPhone`;
  selected=key;section.dataset.companionSelected=key;
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.companion===key));
  controls.hidden=false;preview.hidden=false;for(const article of fallback)article.hidden=true;
  section.dataset.companionEnhanced='true';
  if(status&&announce)status.textContent=`${item.name} preview shown.`;
  if(announce&&canAnimate()&&preview.animate){
   animation=preview.animate([{opacity:.65},{opacity:1}],{duration:160,easing:'ease-out'});
   animation.finished.then(()=>{animation=null;},()=>{});
  }
 }
 for(const button of buttons)button.addEventListener('click',()=>choose(button.dataset.companion));
 const motionObserver=new MutationObserver(()=>{if(!canAnimate())stop();});
 motionObserver.observe(document.body,{attributes:true,attributeFilter:['data-motion','data-collection-view']});
 const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(!visible)stop();});intersection.observe(preview);
 reduced.addEventListener('change',()=>{if(reduced.matches)stop();});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 addEventListener('pagehide',stop);
 choose('recall',false);
}
