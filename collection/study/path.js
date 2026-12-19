(() => {
 const scenes=[["Forest path","path.webp"],["Blue Mountains","/lantern/vista.webp"],["Australian coast","/lantern/coast.webp"],["Tasmanian wilderness","/lantern/tasmania.webp"],["Australian Alps","/lantern/alps.webp"],["Red Centre","/lantern/red-centre.webp"],["Daintree rainforest","/lantern/daintree.webp"],["Western wildflowers","/lantern/wildflowers.webp"],["Kakadu wetlands","/lantern/kakadu.webp"],["Great Ocean Road","/lantern/ocean-road.webp"],["Murray River","/lantern/murray.webp"],["Flinders Ranges","/lantern/flinders.webp"],["Whitsundays","/lantern/whitsundays.webp"],["Southern lights","/lantern/aurora.webp"]];
 const key='coherence.study.display.v1';
 const $=id=>document.getElementById(id);
 const modal=document.querySelector('dialog');
 const hero=document.querySelector('.grove');
 const day=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000};
 const valid=i=>Number.isInteger(i)&&i>=0&&i<scenes.length;
 let prefs={first:day(),locked:null,quiet:false,size:'100'}, timer;
 const unavailable=()=>{$('storage').textContent='This browser can’t save preferences. Changes last until you reload.'};
 function save(){
   try{localStorage.setItem(key,JSON.stringify(prefs))}catch{unavailable()}
 }
 try{
   const p=JSON.parse(localStorage.getItem(key));
   if(Number.isSafeInteger(p?.first))prefs.first=p.first;
   if(valid(p?.locked))prefs.locked=p.locked;
   prefs.quiet=p?.quiet===true;
   if(['100','115','130','150'].includes(p?.size))prefs.size=p.size;
 }catch{unavailable()}
 const today=()=>((day()-prefs.first)%scenes.length+scenes.length)%scenes.length;
 const current=()=>prefs.locked??today();
 const image=i=>'url("'+scenes[i][1]+'")';
 scenes.forEach(([name],i)=>$('scene').add(new Option(name,String(i))));
 function preview(){
   const i=Number($('scene').value);
   $('preview').style.backgroundImage=prefs.quiet?'none':image(i);
   const pinned=prefs.locked===i;
   $('lock').textContent=pinned?'Resume daily rotation':'Lock as favourite';
   $('status').textContent=prefs.locked===null?'Daily rotation · '+scenes[today()][0]:'Favourite locked · '+scenes[prefs.locked][0];
 }
 function apply(){
   document.documentElement.style.fontSize=prefs.size+'%';
   document.body.classList.toggle('quiet',prefs.quiet);
   $('views').hidden=prefs.quiet;
   $('quiet').checked=prefs.quiet;
   $('size').value=prefs.size;
   hero.style.backgroundImage=prefs.quiet?'none':image(current());
   hero.style.backgroundPosition=current()===0?'84% center':'59% center';
   if(modal.open)preview();
 }
 function refresh(){
   clearTimeout(timer);
   apply();
   const d=new Date();
   d.setHours(24,0,0,100);
   timer=setTimeout(refresh,Math.max(100,d-Date.now()));
 }
 $('display').onclick=()=>{
   $('scene').value=current();
   preview();
   modal.showModal();
   modal.scrollTop=0;
 };
 $('scene').onchange=preview;
 $('lock').onclick=()=>{
   const i=Number($('scene').value);
   prefs.locked=prefs.locked===i?null:i;
   $('scene').value=current();
   save();apply();
 };
 $('quiet').onchange=()=>{prefs.quiet=$('quiet').checked;save();apply()};
 $('size').onchange=()=>{prefs.size=$('size').value;save();apply()};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 window.addEventListener('pageshow',refresh);
 save();refresh();
 $('display').hidden=false;
})();
