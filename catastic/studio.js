import {portrait,eyes,tones,surface,bg} from './portrait.js?v=10'
import {painterPanel,paintClick,bindBrush} from './painter.js?v=10'
const $=s=>document.querySelector(s)
const names=['Ginger tabby','Silver tabby','Tuxedo','Calico','Siamese','Midnight','Snow white','Bengal','Maine Coon','British Shorthair','Tortoiseshell','Ragdoll','Sphynx','Abyssinian','Persian','Turkish Van','Tan Birman','Norwegian Forest','Egyptian Mau','Devon Rex']
const order=[0,16,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,17,18,19]
const scenes=['Window seat','Garden','Beach','Fireside','My photo']
const tabs=['Coat','Shape','Eyes','Extras','Scene']
const iris=['Natural','Blue','Green','Amber','Lilac']
const fresh=()=>({id:crypto.randomUUID(),name:'Mango',breed:'',coat:0,eye:0,right:0,tone:0,ear:0,tail:0,fur:0,tint:'',pattern:0,ink:'#42241c',extra:0,scene:0,stars:0,energy:3})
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
function controls(){
 if(tab==='Coat')return `<div class="pages"><h3>Kitten · 20 styles</h3>${btn('‹','prev')} ${page+1} / 5 ${btn('›','next')}</div>
 <div class="tiles">${order.slice(page*4,page*4+4).map(i=>btn('<img alt="" src="cat'+i+'.webp">'+names[i],'coat:'+i,c.coat===i)).join('')}</div>`+
 group('Coat colour','tone',tones)+`<div class="row"><label class="colour">Custom tint <input type="color" data-key="tint" value="${c.tint||'#e89255'}"></label>${btn('Clear tint','clear')}</div>`
 if(tab==='Shape')return group('Ears','ear',['Natural','Wide','Upright','Short'])+group('Tail','tail',['Natural','Short','Long','Lifted'])+group('Fur volume','fur',['Natural','Fluffy','Sleek'])
 if(tab==='Eyes')return ['eye','right'].map((key,k)=>group(k?'Right of picture':'Left of picture',key,iris.map((v,i)=>'<i style="--iris:'+(eyes[i]||'tan')+'"></i>'+v))).join('')+btn('Match both eyes','match')
 if(tab==='Extras')return group('Accessory','extra',['None','Coral bow','Mint bow','Bell'])+group('Markings','pattern',['None','Stripes','Spots','Bib & socks'])+`<label class="colour">Marking colour <input type="color" value="${c.ink}" data-key="ink"></label>`
 return `<h3>Background</h3><div class="tiles scenes">${scenes.slice(0,c.photo?5:4).map((s,i)=>btn('<img alt="" src="'+(i===4?c.photo:'bg'+i+'.webp')+'">'+s,'scene:'+i,c.scene===i)).join('')}</div>
 <label class="upload">＋ Use my photo<input type="file" accept="image/*" id="upload"></label><small>Centred and cropped to a square. Stays in this browser.</small>`
}
function panel(){
 if(view==="Painter")return painterPanel(c)
 if(view==='Camp')return `<h1>Cat Camp</h1><h2>${esc(title())}</h2><p>★ ${c.stars} stars &nbsp; · &nbsp; Energy ${c.energy}/5</p><div class="games">${['Snack time','Brush fur','Play','Moon nap','Sticker hunt','Cuddle'].map((v,i)=>btn(v,'game:'+i)).join('')}</div><p id="mood">Ready for a little adventure.</p>${btn('Save','save',false,'primary')}`
 if(view==='Card')return `<h3>Catastic! &nbsp; / &nbsp; Collectible card</h3><h1>${esc(title())}</h1><h2>${esc(breed())}</h2><p>${traits()}</p><p>★ ${c.stars} Camp stars</p>${btn('Save to Gallery','save',false,'primary')}<div class="row">${btn('Edit','Studio')}${btn('Export card','download')}${btn('Camp','Camp')}</div>`
 return `<h1>Make your cat</h1><div class="fields">${field('Name','name','Cat name')}${field('Breed name','breed',names[c.coat])}</div>
 <button class="openPaint" data-do="Painter"><span></span> Fur Painter <b>›</b></button>
 <div class="tabs">${tabs.map(t=>btn(t,t,t===tab)).join('')}</div>
 <div id="choices">${controls()}</div>${btn('Make card','Card',false,'primary')}`
}
function traits(){return ['Curious','Brave','Dreamy','Playful','Gentle'][c.coat%5]+' · '+['Sunbeam seeker','Moon jumper','Purr magician','Cloud chaser'][c.extra]}
function notice(s){$('#notice').textContent=s}
function draw(){
 const canvas=surface(900).canvas
 canvas.setAttribute('aria-label',names[c.coat]+' · '+scenes[c.scene])
 const target=$('#art')
 portrait(canvas,{...c,still:view==="Painter"},motion&&view!=="Painter").then(()=>{if(target=== $('#art')&&target.pending===canvas){target.style.backgroundImage='url('+bg(c)+')';target.replaceChildren(canvas)}}).catch(()=>notice('Could not open this scene. Try another photo.'))
 target.pending=canvas
}
async function render(){
 $('#root').innerHTML=`<main><header><strong>Catastic!<svg viewBox="0 0 48 44" width="40" fill="currentColor"><ellipse cx="8" cy="18" rx="5" ry="7"/><ellipse cx="18" cy="9" rx="5" ry="7"/><ellipse cx="31" cy="9" rx="5" ry="7"/><ellipse cx="41" cy="19" rx="5" ry="7"/><path d="M10 32Q24 6 38 32Q43 46 26 40Q5 47 10 32"/></svg></strong><nav>${['Studio','Camp','Gallery'].map(t=>btn(t,t,t===view)).join('')}</nav></header>
 ${view==='Gallery'?'<section id="gallery"><h1>Saved cats</h1>'+btn('＋ New cat','new')+' <a href="./classic.html">Classic gallery</a><div id="list"></div></section>':`<div class="layout ${view==="Painter"?"painting":""}"><div class="stage"><div id="art"></div>${btn('⚄ Surprise','surprise',false,'dice')}${btn(motion?'Pause':'Animate','motion',false,'pause')}</div><section id="panel">${panel()}</section></div>`}
 </main><div id="notice" role="status"></div><footer><a href="./classic.html">Classic studio &amp; saved cartoons</a><a href="/">Coherence</a></footer>`
 if(view!=='Gallery'){draw();if(view==='Painter')bindBrush(c,draw);return}
 const list=$('#list')
 try{
  const cats=(await storage('getAll')).sort((a,b)=>b.date-a.date)
  if(!cats.length)list.textContent='Make a card and save it here.'
  for(const cat of cats){
   const el=document.createElement('article')
   el.innerHTML='<canvas width="360" height="360"></canvas><h3>'+esc(cat.name)+'</h3>'+esc(cat.breed||names[cat.coat])+'<div class="row">'+btn('Edit','edit')+btn('Copy','copy')+btn('Delete','delete')+'</div>'
   el.cat=cat;list.append(el);portrait(el.firstChild,cat)
  }
 }catch{notice('Gallery storage is unavailable in this browser.')}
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
 c[k]=t.value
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
  c.photo=p.canvas.toDataURL('image/jpeg',.9);c.scene=4;render()
 }catch{notice('Could not open this image. Try a JPEG or PNG.')}
 finally{URL.revokeObjectURL(url);t.value=''}
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return
 const [act,value]=b.dataset.do.split(':'),n=Number(value),cat=b.closest('article')?.cat
 const rand=m=>Math.floor(Math.random()*m)
 if(act==='Painter'||(act==='paint'&&value==='done')){
  view=act==='Painter'?'Painter':'Studio';render()
  if(innerWidth<=760)document.querySelector('.stage').scrollIntoView()
  return
 }
 if(act==='paint'){paintClick(value,c,draw);return}
 if(act==='download')return download().catch(()=>notice('Download failed. Please try again.'))
 if(act==='save'){
  try{await storage('put',{...c,name:title(),date:Date.now(),photo:c.scene===4?c.photo:null});notice('Saved to Gallery on this device.');b.textContent='Saved ✓'}
  catch{notice('Could not save. Check browser storage or download a PNG.')}
  return
 }
 if(act==='delete'){
  if(!confirm('Remove this cat from your gallery?'))return
  try{await storage('delete',cat.id)}catch{notice('Could not remove this cat.');return}
 }else if(act==='game'){
  c.energy=Math.min(5,Math.max(0,c.energy+[1,0,-1,2,-1,0][n]))
  c.stars+=[2,1,3,1,3,2][n];$('#panel').innerHTML=panel()
  $('#mood').textContent=title()+[' found a tuna treat.',' is extra fluffy.',' chased a moonbeam.',' is dreaming.',' found a sticker!',' is purring.'][n]
  if(motion)$('#art').animate([{transform:'translateY(0)'},{transform:'translateY(-5px)'},{transform:'translateY(0)'}],350)
  return
 }else if(act==='edit'||act==='copy'||act==='new'){
  c=cat?{...cat}:fresh();if(act==='copy')c.id=crypto.randomUUID()
  page=Math.floor(order.indexOf(c.coat)/4);tab='Coat';view='Studio'
 }else if(act==='surprise'){
  c={...fresh(),name:['Pepper','Milo','Mochi','Luna','Pip','Nori'][rand(6)],coat:rand(20),extra:rand(4),scene:rand(4),ear:rand(4),tail:rand(4),eye:rand(5)}
  c.right=c.eye;page=Math.floor(order.indexOf(c.coat)/4);view='Studio'
 }else if(act==='motion'){motion=!motion;b.textContent=motion?'Pause':'Animate';draw();return}
 else if(['Gallery','Camp','Card','Studio'].includes(act))view=act
 else{
  if(tabs.includes(act))tab=act
  else if(act==='prev'||act==='next')page=(page+(act==='prev'?4:1))%5
  else if(act==='match')c.right=c.eye
  else if(act==='clear')c.tint=''
  else c[act]=n
  $('#panel').innerHTML=panel()
  if(value!==undefined||act==='match'||act==='clear')draw()
  if(e.detail===0)document.querySelector('[data-do="'+b.dataset.do+'"]')?.focus()
  return
 }
 render()
})
render()
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
