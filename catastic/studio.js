import {coatFile,portrait,eyes,tones,surface,bg,cutout} from './portrait.js?v=13'
import {painterPanel,paintClick,bindBrush,safePaint} from './painter.js?v=13'
import {dressPanel,bindDress,safeOutfit} from './dress.js?v=13'
import {voicePanel,bindVoice,stopVoice,isMuted,toggleMute,playCat,safeVoice} from './voice.js?v=13'
import {familyView} from './family.js?v=13'
import {placesView,confirmLeavePhoto} from './places.js?v=13'
const $=s=>document.querySelector(s)
const names=['Ginger tabby','Silver tabby','Tuxedo','Calico','Siamese','Midnight','Snow white','Bengal','Maine Coon','British Shorthair','Tortoiseshell','Ragdoll','Sphynx','Abyssinian','Persian','Turkish Van','Seal Birman','Norwegian Forest','Egyptian Mau','Devon Rex']
const order=[0,50,51,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19]
names.push('Russian blue','Cream tabby','Sable','Blue point','Ginger cloud','Snowshoe','Black smoke','Lilac point','Cinnamon tabby','Inky fluff','Apricot bib','White oriental','Dilute calico','Blue bicolour','Golden shaded','Silver chinchilla','Panther','Seal point','Ticked tabby','Flame point','Slate tuxedo','Savannah','Odd-eyed snow','Chocolate','Piebald','Champagne','Tortie bib','Mackerel','Forest brown','Blue mist')
for(let i=20;i<names.length;i++)order.push(i)
names.push('Kiki — Tan Birman','Luna — Black smoke')
const scenes=['Window seat','Garden','Beach','Fireside','My photo']
scenes.push('Blue Mountains','Snowy pines','Native garden','Autumn','Island','Cream sofa','Pink blanket','Library','Christmas','Verandah','Cherry blossoms','Lakeside','Lavender','Rainy lane','Waterfall','Golden Age','Mushroom forest','Pink clouds','Moon castle','Starship','Rose garden','Meadow','Kyoto garden','Sunrise','City lights','Honey studio')
const tabs=['Coat','Shape','Eyes','Scene']
const iris=['Natural','Blue','Green','Amber','Lilac']
const fresh=()=>({id:crypto.randomUUID(),name:'Kiki',breed:'',age:0,build:0,pupil:0,nose:0,coat:50,eye:0,right:0,tone:0,ear:0,tail:0,fur:0,tint:'',pattern:0,ink:'#42241c',extra:0,scene:0,stars:0,energy:3})
let c=fresh(),view='Studio',tab='Coat',page=0,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const title=()=>c.name.trim()||'Mystery Whiskers'
const breed=()=>c.breed.trim()||names[c.coat]
const db=new Promise((resolve,reject)=>{
 const r=indexedDB.open('catastic-portraits',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('cats',{keyPath:'id'})
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
})
db.catch(()=>{})
async function storage(action,key){
 const d=await db
 return new Promise((ok,bad)=>{
  const tx=d.transaction('cats',action==='getAll'?'readonly':'readwrite')
  const r=tx.objectStore('cats')[action](key)
  tx.oncomplete=()=>ok(r.result);tx.onabort=()=>bad(tx.error)
 })
}
function btn(label,act,active=false,cls=''){
 return `<button type="button" data-do="${act}" class="${cls}" aria-pressed="${active}">${label}</button>`
}
function group(label,key,list){
 return `<h3>${label}</h3><div class="row">${list.map((v,i)=>btn(v,key+':'+i,c[key]===i)).join('')}</div>`
}
function field(label,key,placeholder){
 return `<label>${label}<input maxlength="32" data-key="${key}" placeholder="${placeholder}" value="${esc(c[key])}"></label>`
}
const optional=(k,def)=>{try{return localStorage.getItem('catastic-'+k)??def}catch{return def}}
function pref(k,value){try{localStorage.setItem('catastic-'+k,String(value))}catch{}}
motion=optional('move',String(motion))==='true'
let large=optional('large','false')==='true',quiet=optional('quiet','false')==='true',simple=optional('simple','false')==='true'
let scenePage=0,timer,dirty=false,removed=false,undoCat
const sections={Studio:'Create',Lab:'Breed Lab',Photos:'Photos',Camp:'Camp',Gallery:'Gallery'}
const tools={Studio:'Cat',Painter:'Paint',Dress:'Dress',Voice:'Voice'}
const draftDB=new Promise((ok,bad)=>{
 const r=indexedDB.open('catastic-workbench',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('draft')
 r.onsuccess=()=>ok(r.result);r.onerror=()=>bad(r.error)
})
async function draft(action,record){
 const d=await draftDB
 return new Promise((ok,bad)=>{
  const tx=d.transaction('draft',action==='get'?'readonly':'readwrite'),store=tx.objectStore('draft')
  const r=action==='put'?store.put(record,'current'):store[action]('current')
  tx.oncomplete=()=>ok(r.result);tx.onabort=()=>bad(tx.error)
 })
}
function flush(){
 clearTimeout(timer)
 if(!dirty||removed)return
 dirty=false
 draft('put',c).catch(()=>{dirty=true;notice('Draft storage unavailable. Save a card before leaving.')})
}
function changed(){dirty=true;removed=false;clearTimeout(timer);timer=setTimeout(flush,450)}
window.addEventListener('pagehide',flush)
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
function clean(row){
 const out=fresh()
 if(!Number.isInteger(row.coat)||row.coat<0||row.coat>=names.length)throw Error('Unknown kitten style.')
 for(const [k,v] of Object.entries({coat:names.length-1,age:2,build:2,pupil:2,nose:2,eye:4,right:4,tone:3,ear:3,tail:3,fur:2,pattern:3,extra:3,scene:30,energy:5,stars:1e9,date:1e15})){
  if(Number.isInteger(row[k])&&row[k]>=0&&row[k]<=v)out[k]=row[k]
 }
 for(const k of ['name','breed','personality'])if(typeof row[k]==='string')out[k]=row[k].slice(0,32)
 for(const k of ['tint','ink'])if(/^#[a-f0-9]{6}$/i.test(row[k]))out[k]=row[k]
 if(row.photo){
  if(typeof row.photo!=='string'||row.photo.length>15000000||!/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(row.photo))throw Error('Invalid or oversized photo.')
  out.photo=row.photo
 }
 if(out.scene===4&&!out.photo)out.scene=0
 if(row.paint){
  out.paint=safePaint(row.paint)
  if(out.paint.length!==row.paint.length)throw Error('Unsupported paint layers. The original file is unchanged.')
 }
 if(row.voice){
  out.voice=safeVoice(row.voice)
  if(row.voice.clips&&row.voice.clips.length!==out.voice.clips.length)throw Error('A recording could not be restored.')
 }
 if(row.outfit)out.outfit=safeOutfit(row.outfit)
 if(row.campInfo){
  const a=row.campInfo
  out.campInfo={room:[0,1,2,3].includes(a.room)?a.room:1,decor:typeof a.decor==='string'?a.decor.slice(0,24):'None',visits:Number(a.visits)||0,friends:{}}
  for(const [id,n] of Object.entries(a.friends||{}))if(/^[0-9a-f-]{36}$/.test(id))out.campInfo.friends[id]=Number(n)||0
 }
 return out
}
let tip;function notice(s){const el=$("#notice");if(el){el.textContent=s;clearTimeout(tip);tip=setTimeout(()=>el.textContent="",4000)}}
const put=cat=>storage('put',cat)
function edit(cat){
 if(!confirmLeavePhoto(c))return
 undoCat=c;c=Object.assign(fresh(),cat);tab='Coat';page=Math.max(0,Math.floor(order.indexOf(c.coat)/4));scenePage=0
 changed();show('Studio')
}
const api={names,scenes,newCat:fresh,put,all:()=>storage('getAll'),clean,edit,show,portrait,cutout,notice,changed,safeVoice,playCat,motion:()=>motion&&!quiet,
 async remove(id){await storage('delete',id);if(id===c.id){removed=true;dirty=false;clearTimeout(timer);await draft('delete').catch(()=>{});c=fresh();undoCat=null}}}
function show(to){flush();view=to;render();window.scrollTo(0,0)}
function controls(){
 if(tab==='Coat')return `<div class="pages"><h3>Choose your cat</h3>${btn('‹','prev')} ${page+1} / 13 ${btn('›','next')}</div>
 <div class="tiles">${order.slice(page*4,page*4+4).map(i=>btn('<img alt="" src="'+coatFile(i)+'">'+names[i],'coat:'+i,c.coat===i)).join('')}</div>
 <div class="row jump">${btn('All 52 styles','browse')}${btn('Kiki','coat:50',c.coat===50)}${btn('Luna','coat:51',c.coat===51)}</div>`+
 group('Coat colour','tone',tones)+`<div class="row"><label class="colour">Custom tint <input type="color" data-key="tint" value="${c.tint||'#e89255'}"></label>${btn('Clear tint','clear')}</div>`+group('Age','age',['Kitten','Teen','Adult'])
 if(tab==='Shape')return group('Ears','ear',['Natural','Wide','Upright','Short'])+group('Tail','tail',['Natural','Short','Long','Lifted'])+group('Fur volume','fur',['Natural','Fluffy','Sleek'])+group('Build','build',['Natural','Slender','Stocky'])+group('Nose','nose',['Natural','Pink','Brown'])
 if(tab==='Eyes')return ['eye','right'].map((key,k)=>group(k?'Right of picture':'Left of picture',key,iris.map((v,i)=>'<i style="--iris:'+(eyes[i]||'tan')+'"></i>'+v))).join('')+btn('Match both eyes','match')+group('Pupils','pupil',['Natural','Narrow','Round'])
 const choices=scenes.map((s,i)=>[s,i]).filter(([s,i])=>i!==4||c.photo)
 return `<div class="pages"><h3>Background</h3>${btn('‹','sPrev')} ${scenePage+1} / 8 ${btn('›','sNext')}</div>
 <div class="tiles scenes">${choices.slice(scenePage*4,scenePage*4+4).map(([s,i])=>btn('<img alt="" src="'+(i===4?c.photo:'bg'+i+'.webp')+'">'+s,'scene:'+i,c.scene===i)).join('')}</div>
 <label class="upload">＋ Use my photo<input type="file" accept="image/*" id="upload"></label><small>Centred and cropped to a square. Stays in this browser.</small>${btn('Open Photo Studio','Photos')}`
}
function traits(){return (c.personality||['Curious','Brave','Dreamy','Playful','Gentle'][c.coat%5])+' · '+['Sunbeam seeker','Moon jumper','Purr magician','Cloud chaser'][c.extra||0]}
function panel(){
 if(view==='Voice')return voicePanel(c)
 if(view==='Dress')return dressPanel(c)
 if(view==='Painter')return painterPanel(c)
 if(view==='Card')return `<h3>Collectible card</h3><h1>${esc(title())}</h1><h2>${esc(breed())}</h2><p>${esc(traits())}</p><p>★ ${c.stars} Camp stars</p>${btn('Save to Gallery','save',false,'primary')}<div class="row">${btn('Edit','Studio')}${btn('Export card','download')}${btn('Camp','Camp')}</div>`
 return `<div class="fields">${field('Name','name','Cat name')}${field('Breed name','breed',names[c.coat])}</div>
 <div class="tabs">${(simple?["Coat","Scene"]:tabs).map(t=>btn(t,t,t===tab)).join('')}</div>
 <div id="choices">${controls()}</div>${btn('Make card','Card',false,'primary')}
 <div class="row">${btn('New cat','new')}${btn('Save','save')}${undoCat?btn('Previous cat','previous'):''}</div>`
}
function draw(){
 const target=$('#art');if(!target)return
 const canvas=surface(900).canvas
 canvas.setAttribute('aria-label',names[c.coat]+' · '+scenes[c.scene])
 target.pending=canvas
 const state={...c,still:view==='Painter'}
 portrait(canvas,state,api.motion()&&!state.still).then(()=>{
  if(target!==$('#art')||target.pending!==canvas)return
  target.style.backgroundImage='url('+bg(state)+')';target.replaceChildren(canvas)
 }).catch(()=>notice('Could not open this scene. Check your connection or try another photo.'))
}
const paths={Studio:'M3 12V4L8 7Q12 5 16 7L21 4V13A9 8 0 0 1 3 12ZM8 12V13M16 12V13M11 16H13',Lab:'M8 3H16M10 3V10L4 19Q3 21 6 21H18Q21 21 20 19L14 10V3M8 14H16',Photos:'M3 8H7L9 5H15L17 8H21V20H3ZM16 14A4 4 0 1 1 8 14A4 4 0 1 1 16 14',Camp:'M8 3L20 21H4L16 3M9 21L12 16L15 21',Gallery:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',audio:'M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18',menu:'M3 6H21M3 12H21M3 18H21'}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>`
function soundButton(){const b=$('[data-do="mute"]');if(!b)return;b.innerHTML=icon(isMuted()?'mute':'audio');b.setAttribute('aria-label',isMuted()?'Enable sounds':'Mute sounds')}
window.addEventListener('catasticmute',soundButton)
function render(){
 stopVoice()
 const single=view in tools||view==='Card'
 document.body.classList.toggle('large',large);document.body.classList.toggle('quiet',quiet)
 $('#root').innerHTML=`<main><header><button class="brand" data-do="Studio"><img src="pocket.png" alt="">Catastic!</button>
 <nav>${Object.entries(sections).map(([k,label])=>btn(icon(k)+'<span>'+label+'</span>',k,k==='Studio'?single:k===view)).join('')}</nav>
 ${single?btn('Save','save',false,'quickSave'):''}<button data-do="mute" class="ic"></button><button data-do="menu" aria-label="Settings" class="ic">${icon('menu')}</button></header>
 <div id="content"></div></main><div id="notice" role="status"></div>
 <footer><a href="./classic.html">Classic Studio &amp; saved cartoons</a><a href="/">Coherence</a></footer>`
 soundButton()
 const content=$('#content')
 if(!single){
  const module=['Camp','Photos'].includes(view)?placesView:familyView
  module(view,content,c,api).catch(e=>{console.error(e);notice('Unable to load this collection. Please check device storage.')});return
 }
 content.innerHTML=`<div class="layout ${view==='Painter'?'painting':''}"><div class="stage"><div id="art"></div>${btn('⚄ Surprise','surprise',false,'dice')}${btn(api.motion()?'Pause':'Animate','motion',false,'pause')}${view==='Painter'?'':btn('♪ Meow','meow',false,'meow')}</div>
 <div id="desk"><div class="studioHead"><h1>${view==='Studio'?'Make your cat':esc(title())}</h1>${btn('Save','save')}</div>
 <div class="modes">${Object.entries(tools).map(([key,label])=>btn(label,key,key===view)).join('')}</div>
 <section id="panel">${panel()}</section></div></div>`
 draw()
 if(view==='Painter')bindBrush(c,()=>{changed();draw()})
 else if(view==='Dress')bindDress(c,()=>{changed();draw()})
 else if(view==='Voice')bindVoice(c,changed)
 if(view!=='Painter'){
  const art=$('#art')
  let t
  art.onpointerdown=()=>{t=performance.now()}
  art.onpointerup=()=>{if(t)playCat(c,performance.now()-t>300?'brush':'meow');t=null}
 }
}
async function download(){
 const cat={...c},p=surface(1000,1250),art=surface(900)
 const labels=[title(),breed(),traits()+'  •  '+c.stars+' stars']
 await portrait(art.canvas,cat)
 p.fillStyle='#fff7eb';p.fillRect(0,0,1000,1250);p.drawImage(art.canvas,50,50)
 p.textAlign='center'
 ;[...labels,'Catastic!'].forEach((s,i)=>{
  p.font='bold '+[65,40,30,39][i]+'px sans-serif';p.fillStyle=i===3?'#ed473b':'#432317'
  p.fillText(s,500,[1035,1090,1145,1210][i],900)
 })
 const blob=await new Promise(ok=>p.canvas.toBlob(ok,'image/png'))
 if(!blob)throw Error('PNG unavailable')
 const url=URL.createObjectURL(blob),d=document.createElement('dialog')
 d.innerHTML='<form method="dialog"><button>Close</button></form><img alt="Finished Catastic card"><a class="primary">Save PNG</a><small>On iPhone, touch and hold the card to save it to Photos.</small>'
 d.querySelector('img').src=url
 const a=d.querySelector('a');a.href=url;a.download='Catastic-'+labels[0]+'.png'
 d.onclose=()=>{d.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 document.body.append(d);d.showModal()
}
document.addEventListener('input',({target:t})=>{
 const k=t.dataset.key
 if(!k)return
 c[k]=t.value;changed()
 if(t.type==='color')draw()
})
document.addEventListener('change',async({target:t})=>{
 if(t.id!=='upload'||!t.files.length)return
 const url=URL.createObjectURL(t.files[0])
 try{
  const im=new Image();im.src=url;await im.decode()
  if(!t.isConnected)return
  const size=Math.min(im.width,im.height),p=surface(Math.min(size,1400))
  p.drawImage(im,(im.width-size)/2,(im.height-size)/2,size,size,0,0,p.canvas.width,p.canvas.height)
  c.photo=p.canvas.toDataURL('image/jpeg',.9);c.scene=4;scenePage=1;changed();render()
 }catch{notice('Could not open this image. Try a JPEG or PNG.')}
 finally{URL.revokeObjectURL(url);t.value=''}
})
function popup(body){
 const d=document.createElement('dialog')
 d.innerHTML='<form method="dialog"><button>Close</button></form>'+body
 d.onclose=()=>d.remove()
 document.body.append(d);d.showModal()
}
function settings(){
 popup(`<h2>Studio settings</h2><div class="prefs">
 ${btn('Larger text','large',large)}${btn('Quiet mode','quiet',quiet)}${btn('Simple controls','simple',simple)}
 ${btn('Motion','motion',motion&&!quiet)}${btn('Save all styles offline','pack')}
 </div><p id="packStatus" role="status"></p><p>Tap a kitten to hear its voice. Hold for a purr. Use Paint to colour fur or sample a photo, and Dress to layer accessories.</p>
 <p>Your draft, Gallery and recordings stay in this browser. Back up in Gallery before clearing site data.</p>
 <a href="./classic.html">Classic Studio</a>`)
}
async function pack(){
 const status=$('#packStatus')
 try{
  const store=await caches.open('catastic-v14')
  const files=[...names.map((_,i)=>coatFile(i)),...scenes.map((_,i)=>i===4?'':'bg'+i+'.webp').filter(Boolean),...Array.from({length:20},(_,i)=>'acc'+i+'.webp')]
  for(let i=0;i<files.length;i+=4){
   status.textContent='Saving '+i+' of '+files.length+'…'
   await Promise.all(files.slice(i,i+4).map(async file=>{if(!await store.match(file))await store.add(file)}))
  }
  status.textContent='All styles saved for offline use.'
 }catch{status.textContent='Offline save incomplete. Check storage and connection.'}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-do]');if(!b)return
 const [act,value]=b.dataset.do.split(':'),n=Number(value)
 if(act==='download')return download().catch(()=>notice('Could not export this card.'))
 if(act==='save'){
  try{
   c.date=Date.now()
   await put({...c,name:title()});changed()
   notice('Saved to Gallery on this device.');b.textContent='Saved ✓'
   setTimeout(()=>{if(b.isConnected)b.textContent=view==='Card'?'Save to Gallery':'Save'},1600)
  }catch{notice('Storage unavailable. Export your card and check browser storage.')}
  return
 }
 if(act==='browse'){
  popup('<h2>Choose a starting cat</h2><div class="tiles allCats">'+order.map(i=>btn('<img loading="lazy" alt="" src="'+coatFile(i)+'">'+names[i],'coat:'+i,c.coat===i)).join('')+'</div>');return
 }
 if(act==='menu')return settings()
 if(act==='pack')return pack()
 if(act==='mute'){toggleMute();return}
 if(act==="meow"){if(isMuted()){notice("Sound is muted. Tap the speaker to listen.");return}playCat(c);return}
 if(['large','quiet','motion','simple'].includes(act)){
  const inDialog=!!b.closest('dialog')
  if(act==='large')large=!large
  if(act==='simple'){simple=!simple;tab='Coat'}
  if(act==='quiet'){quiet=!quiet;if(quiet&&!isMuted())toggleMute()}
  if(act==='motion'){motion=!api.motion();if(motion)quiet=false}
  for(const [k,v] of Object.entries({large,quiet,simple,move:motion}))pref(k,v)
  b.closest('dialog')?.close();render();if(inDialog)settings();return
 }
 if(act==='paint'&&value!=='done'){paintClick(value,c,()=>{changed();draw()});return}
 if(act==='previous'&&undoCat)return edit(undoCat)
 if(act==='new')return edit(fresh())
 if(act==='surprise'){
  const r=m=>Math.floor(Math.random()*m)
  const next={...fresh(),name:['Pepper','Milo','Mochi','Luna','Pip','Nori'][r(6)],coat:r(names.length),extra:r(4),scene:r(4),ear:r(4),tail:r(4),eye:r(5)}
  next.right=next.eye;return edit(next)
 }
 if(act==='paint'||Object.hasOwn(tools,act)||Object.hasOwn(sections,act)||act==='Card'){
  show(act==='paint'?'Studio':act);return
 }
 if(tabs.includes(act)){
  tab=act
  if(tab==='Scene')scenePage=Math.floor((c.scene>4&&!c.photo?c.scene-1:c.scene)/4)
 }else if(act==='prev'||act==='next')page=(page+(act==='prev'?12:1))%13
 else if(act==='sPrev'||act==='sNext')scenePage=(scenePage+(act==='sPrev'?7:1))%8
 else{
  if(act==='match')c.right=c.eye
  else if(act==='clear')c.tint=''
  else if(value!==undefined&&Object.hasOwn(c,act)){
   if(act==='coat'){b.closest('dialog')?.close();page=Math.floor(order.indexOf(n)/4)
    if(!c.date&&((c.coat===50&&c.name==='Kiki')||(c.coat===51&&c.name==='Luna')||(c.coat===0&&c.name==='Mango')))c.name=n===50?'Kiki':n===51?'Luna':'Mango'
   }
   c[act]=n
  }else return
  changed();draw()
 }
 $('#panel').innerHTML=panel()
 if(!e.detail)document.querySelector('[data-do="'+b.dataset.do+'"]')?.focus({preventScroll:true})
})
async function init(){
 try{
  const old=await draft('get')
  if(old&&Number.isInteger(old.coat)&&names[old.coat]){c=Object.assign(fresh(),old);page=Math.floor(order.indexOf(c.coat)/4)}
 }catch{}
 render()
}
init()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
