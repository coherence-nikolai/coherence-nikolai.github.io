// Photo layout is session-local. Only the chosen cat's own scene and camp
// progress belong in its gallery record; group photos leave as flat PNGs.
const drafts=new WeakMap()
const clamp=(x,min,max)=>Math.min(max,Math.max(min,x))
const title=c=>String(c.name||'Kitten').trim()||'Kitten'
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(id,label,sel=null,cls='')=>`<button type="button" class="${cls}" data-p="${id}" ${sel===null?'':'aria-pressed="'+sel+'"'}>${label}</button>`
const slider=(id,label,v,min,max,unit='%')=>`<label class="pl-slider">${label}<input type="range" min="${min}" max="${max}" data-slider="${id}" value="${v}"><output>${v}${unit}</output></label>`
const select=(id,label,items,idx)=>`<label class="pl-select">${label}<select data-pick="${id}">${items.map(([j,t])=>`<option value="${j}" ${idx===j?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`
const shot=(c,x=50,y=95,size=86)=>({cat:c,x,y,size,flip:false})
const shapes={'Square':[1800,1800],'Portrait':[1600,2000],'Wide':[2240,1260],'Wallpaper':[1080,1920],'Poster':[1600,2000],'Sticker':[1600,1600]}
const fresh=c=>({cats:[shot(c)],at:0,shape:'Square',light:0,warmth:0,blur:0,shadow:60,bx:50,by:50,zoom:100,caption:title(c)})
function arrange(d){
 const n=d.cats.length
 d.cats.forEach((t,j)=>Object.assign(t,{x:(j+.5)*100/n,y:95,size:Math.round(Math.min(86,126/n))}))
}
function geometry(w,h,t){
 const size=t.size*Math.min(w,h)/100,centre=t.cat.coat<50&&t.cat.coat%2?.515:.57
 return {x:t.x*w/100-size*(t.flip?1-centre:centre),y:t.y*h/100-size,size}
}
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
async function decode(src){
 const im=new Image();im.src=src;await im.decode();return im
}
async function photoFile(file){
 const url=URL.createObjectURL(file)
 try{
  const img=await decode(url),s=Math.min(1,2200/Math.max(img.width,img.height))
  const cv=surface(Math.max(1,Math.round(img.width*s)),Math.max(1,Math.round(img.height*s)))
  cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height)
  return cv.toDataURL('image/jpeg',.9)
 }finally{URL.revokeObjectURL(url)}
}
function drawPhoto(canvas,d,image,layers){
 const p=canvas.getContext('2d'),w=canvas.width,h=canvas.height,sticker=d.shape==='Sticker'
 p.clearRect(0,0,w,h)
 if(!sticker){
  const r=Math.max(w/image.width,h/image.height)*d.zoom/100,bw=image.width*r,bh=image.height*r
  const x=(w-bw)*d.bx/100,y=(h-bh)*d.by/100
  p.save();p.fillStyle='#f8f3e7';p.fillRect(0,0,w,h)
  if(d.blur>0){
   // A small intermediate image provides soft focus even without canvas filters.
   const size=Math.max(24,Math.round(520/(1+d.blur*.38))),soft=surface(size,Math.round(size*h/w))
   const q=soft.getContext('2d');q.imageSmoothingQuality='high'
   q.drawImage(image,x*size/w,y*soft.height/h,bw*size/w,bh*soft.height/h)
   p.drawImage(soft,0,0,w,h)
  }else p.drawImage(image,x,y,bw,bh)
  p.restore()
 }
 for(let i=0;i<d.cats.length;i++){
  const t=d.cats[i],{x,y,size}=geometry(w,h,t)
  if(!sticker&&d.shadow){
   p.save();p.translate(t.x*w/100,t.y*h/100-size*.033);p.scale(size*.4,size*.052)
   const gr=p.createRadialGradient(0,0,0,0,0,1)
   gr.addColorStop(0,'rgba(32,19,9,'+d.shadow/100+')');gr.addColorStop(1,'rgba(32,19,9,0)')
   p.fillStyle=gr;p.fillRect(-1,-1,2,2);p.restore()
  }
  p.save();p.translate(x+(t.flip?size:0),y);if(t.flip)p.scale(-1,1)
  p.drawImage(layers[i],0,0,size,size);p.restore()
 }
 p.save();p.globalCompositeOperation='source-atop'
 for(const [v,c1,c2] of [[d.light,'#fff6d9','#0c1630'],[d.warmth,'#ff932d','#368dff']]){
  p.fillStyle=v>0?c1:c2;p.globalAlpha=Math.abs(v)/240;p.fillRect(0,0,w,h)
 }
 p.restore()
 if(d.shape==='Poster'){
  p.lineWidth=w*.022;p.strokeStyle='#fffaf0';p.strokeRect(0,0,w,h)
  p.fillStyle='#fffaf0';p.fillRect(0,0,w,h*.105)
  p.textAlign='center';p.textBaseline='middle';p.fillStyle='#194c37';p.font='bold '+Math.round(w*.055)+'px Georgia, serif'
  p.fillText(d.caption||'Catastic!',w/2,h*.055,w*.88)
 }
}
async function exportPhoto(cv,d,root){
 const b=await new Promise(ok=>cv.toBlob(ok,'image/png'))
 if(!b)throw Error('Could not create file')
 if(!root.isConnected)return
 const url=URL.createObjectURL(b),dialog=document.createElement('dialog')
 dialog.className='pl-export'
 dialog.innerHTML=`<form method="dialog"><button>Close</button></form><img alt="Your finished cat portrait"><a download="Catastic-${d.shape}.png">Save PNG</a><p>${cv.width} × ${cv.height} · On iPhone, touch and hold the image to save it.</p>`
 dialog.querySelector('img').src=url;dialog.querySelector('a').href=url
 dialog.onclose=()=>{dialog.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
 dialog.querySelector("a").onclick=()=>clear(d)
 document.body.append(dialog);dialog.showModal()
}
export async function placesView(view,container,c,api){
 const isCamp=view==='Camp',root=document.createElement('div')
 root.className='pl-root'+(isCamp?' pl-camp':'')
 root.innerHTML=`<div class="pl-stage"><div class="pl-mat"><canvas width="900" height="900" aria-label="${isCamp?'Cat Camp':'Photo preview'}"></canvas></div><div class="pl-stage-tools"></div></div><div class="pl-panel"><h1>${isCamp?'Cat Camp':'Photo Studio'}</h1><div class="pl-body"></div><div class="pl-footer"></div><div role="status" class="pl-status"></div></div>`
 container.replaceChildren(root)
 const $=s=>root.querySelector(s)
 const cv=$('canvas'),body=$('.pl-body'),foot=$('.pl-footer'),stage=$('.pl-mat'),top=$('.pl-stage-tools')
 const tell=msg=>{$('.pl-status').textContent=msg}
 const saved=await api.all().catch(()=>[])
 if(!root.isConnected)return
 if(isCamp)return camp(root,cv,body,foot,stage,top,c,saved,api,tell)
 const d=drafts.get(c)||fresh(c)
 drafts.set(c,d);d.cats[0].cat=c
 const fullList=api.scenes||['Window seat','Garden','Beach','Fireside','My photo']
 const scenes=Array.from({length:31},(_,j)=>[j,fullList[j]||'Scene '+(j>4?j:j+1)]).filter(([j])=>j!==4||c.photo)
 const src=j=>j===4?c.photo:'bg'+j+'.webp'
 let page=Math.max(0,Math.floor(scenes.findIndex(([j])=>j===c.scene)/4)),tab='Scene'
 let back,layers=[],ticket=0,drag=null,ready=false
 const current=()=>d.cats[d.at]
 const render=()=>{
  if(!ready)return
  const [w,h]=shapes[d.shape],scale=1100/Math.max(w,h)
  if(cv.width!==Math.round(w*scale)||cv.height!==Math.round(h*scale)){
   cv.width=Math.round(w*scale);cv.height=Math.round(h*scale)
  }
  cv.classList.toggle('pl-transparent',d.shape==='Sticker')
  drawPhoto(cv,d,back,layers)
 }
 const load=async()=>{
  ready=false
  const token=++ticket
  foot.querySelector('button').disabled=true
  try{
   const result=await Promise.all([decode(src(c.scene)),...d.cats.map(t=>api.cutout(t.cat))])
   if(token!==ticket||!root.isConnected)return
   ;[back,...layers]=result;ready=true;render();foot.querySelector('button').disabled=false
  }catch{if(token===ticket)tell('Could not load the picture. Try a different scene.')}
 }
 const renderPanel=()=>{
  const t=current(),nav='<div class="pl-tabs">'+['Scene','Cats','Light','Frame'].map(s=>btn(s,s,tab===s)).join('')+'</div>'
  top.innerHTML=btn('back','Move scene',tab==='Scene')+btn('move','Move cats',tab==='Cats')
  foot.innerHTML=btn('export','Export '+(d.shape==='Sticker'?'sticker':d.shape==='Poster'?'poster':'photo'),null,'pl-main')
  if(d.cats.length>1)foot.innerHTML+="<p>Export before switching cats. Group arrangements stay in this session.</p>"
  foot.querySelector('button').disabled=!ready
  let controls=''
  if(tab==='Scene'){
   controls=`<div class="pl-pages">${btn('prev','‹')}<span>Backgrounds · ${page+1} of ${Math.ceil(scenes.length/4)}</span>${btn('next','›')}</div><div class="pl-grid">${scenes.slice(page*4,page*4+4).map(([j,t])=>btn('scene-'+j,'<img alt="" src="'+(j===4?'':src(j))+'">'+esc(t),c.scene===j)).join('')}</div>
   <label class="pl-upload">＋ Use my photo<input type="file" accept="image/*"></label>${slider('zoom','Zoom',d.zoom,100,300)}
   <details><summary>Background position</summary>${slider('bx','Across',d.bx,0,100)}${slider('by','Down',d.by,0,100)}</details>
   <p>${d.shape==='Sticker'?'The sticker has a transparent background. Change Frame to see the scene.':'Zoom in, then drag the background to frame your cat. Photos stay in this browser.'}</p>`
  }else if(tab==='Cats'){
   controls=select('at','Moving',d.cats.map((a,j)=>[j,(j+1)+' · '+title(a.cat)]),d.at)
   controls+=select('friend','Add cat',[[-1,'Choose a friend'],...saved.map((cat,j)=>[j,title(cat)]),[-2,'Another copy of '+title(c)]],-1)
   controls+=slider('size','Size',t.size,10,150)+slider('x','Across',t.x,0,100)+slider('y','Down',t.y,10,130)
   controls+='<div class="pl-row">'+btn('flip','Flip',t.flip)+btn('lineup','Line up')+(d.at?btn('remove','Remove'):'')+'</div><p>Choose a cat, then drag it in the photo. You can include up to six cats.</p>'
  }else if(tab==='Light'){
   controls=slider('light','Brightness',d.light,-100,100)+slider('warmth','Warmth',d.warmth,-100,100)+slider('shadow','Shadows',d.shadow,0,100)+slider('blur','Soft focus',d.blur,0,100)+btn('natural','Natural light')
  }else{
   controls='<div class="pl-modes">'+Object.keys(shapes).map(s=>btn('shape-'+s,'<span>'+s+'</span><small>'+shapes[s].join(' × ')+'</small>',d.shape===s)).join('')+'</div>'
   if(d.shape==='Poster')controls+='<label class="pl-select">Caption<input maxlength="48" data-caption></label>'
   controls+='<p>Use Sticker for a cutout with a transparent background. A wallpaper fits a tall phone screen.</p>'
  }
  body.innerHTML=nav+controls
  if($('[data-caption]'))$('[data-caption]').value=d.caption
  if($('[data-p="scene-4"] img'))$('[data-p="scene-4"] img').src=c.photo
  if($('[data-pick="friend"]'))$('[data-pick="friend"]').disabled=d.cats.length>=6
  for(const [id,name] of [['prev','Previous backgrounds'],['next','Next backgrounds']])$('[data-p="'+id+'"]')?.setAttribute('aria-label',name)
 }
 const scene=j=>{mark(d);c.scene=j;d.bx=d.by=50;d.zoom=100;api.changed();renderPanel();load()}
 root.onclick=async e=>{
  const act=e.target.closest('[data-p]')?.dataset.p
  if(!act)return
  tell('')
  if(act==="export"){
   if(!ready)return
   const big=surface(...shapes[d.shape])
   try{drawPhoto(big,d,back,layers);await exportPhoto(big,d,root)}catch{tell('Export failed. Try a smaller frame.')}
   return
  }
  if(['Scene','Cats','Light','Frame'].includes(act))tab=act
  else if(act==='move'||act==='back')tab=act==='move'?'Cats':'Scene'
  else if(act==='prev'||act==='next'){const n=Math.ceil(scenes.length/4);page=(page+(act==='prev'?n-1:1))%n}
  else if(act.startsWith('scene-'))return scene(Number(act.slice(6)))
  else if(act.startsWith('shape-'))d.shape=act.slice(6)
  else if(act==='natural')Object.assign(d,{light:0,warmth:0,blur:0,shadow:60})
  else if(act==='flip')current().flip=!current().flip
  else if(act==='lineup')arrange(d)
  else if(act==='remove'&&d.at){d.cats.splice(d.at,1);layers.splice(d.at,1);d.at=0;arrange(d);if(!ready)load()}
  if(["flip","lineup","remove","natural"].includes(act)||act.startsWith("shape-"))mark(d)
  renderPanel();render()
 }
 root.oninput=e=>{
  const el=e.target,key=el.dataset.slider
  if(key){mark(d);(key in current()?current():d)[key]=+el.value;el.nextElementSibling.textContent=el.value+'%';render()}
  if(el.hasAttribute('data-caption')){mark(d);d.caption=el.value;render()}
 }
 root.onchange=async e=>{
  const el=e.target,j=+el.value
  if(el.files?.length){
   try{
    const f=await photoFile(el.files[0]);if(!root.isConnected)return
    c.photo=f;if(!scenes.some(([id])=>id===4))scenes.splice(4,0,[4,'My photo']);page=1;tab='Scene';scene(4)
   }catch{tell('Could not open this photo. Try JPEG or PNG.')}
  }
  if(el.dataset.pick==='at'){d.at=j;renderPanel()}
  if(el.dataset.pick==='friend'&&j!==-1&&d.cats.length<6){
   d.cats.push(shot(j===-2?c:saved[j]));d.at=d.cats.length-1;arrange(d);mark(d);renderPanel();load()
  }
 }
 cv.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||!ready)return
  if(tab!=='Scene'&&tab!=='Cats'){tab='Cats';renderPanel()}
  cv.setPointerCapture(e.pointerId)
  const b=cv.getBoundingClientRect(),t=current()
  mark(d);drag={x:e.clientX,y:e.clientY,b,tx:t.x,ty:t.y,bx:d.bx,by:d.by}
 }
 cv.onpointermove=e=>{
  if(!drag||!cv.hasPointerCapture(e.pointerId))return
  const {x,y,b,bx,by,tx,ty}=drag,dx=e.clientX-x,dy=e.clientY-y
  if(tab==='Scene'){
   const r=Math.max(b.width/back.width,b.height/back.height)*d.zoom/100
   d.bx=clamp(Math.round(bx-dx*100/Math.max(1,r*back.width-b.width)),0,100)
   d.by=clamp(Math.round(by-dy*100/Math.max(1,r*back.height-b.height)),0,100)
  }else{
   current().x=clamp(Math.round(tx+dx*100/b.width),0,100)
   current().y=clamp(Math.round(ty+dy*100/b.height),10,130)
  }
  render()
 }
 cv.onlostpointercapture=()=>{drag=null;renderPanel()}
 renderPanel();await load()
}
let pending=null
function warn(e){if(pending){e.preventDefault();e.returnValue=''}}
function mark(d){
 if(d.cats.length>1){pending=d;window.addEventListener('beforeunload',warn)}
 else clear(d)
}
function clear(d){if(pending===d){pending=null;window.removeEventListener('beforeunload',warn)}}
export function confirmLeavePhoto(c){
 const d=drafts.get(c)
 if(!d||pending!==d)return true
 if(!confirm('Your group photo has not been exported. Leave this cat and lose the arrangement?'))return false
 clear(d);return true
}
async function camp(root,cv,body,foot,stage,top,c,saved,api,tell){
 const friends=saved.filter(a=>a.id!==c.id)
 const games=[
  ['feed','Snack time','🍣','found a salmon treat.',1],
  ['brush','Brush fur','🪮','has a glossy coat.',0],
  ['play','Chase light','🔴','caught the little light!',-1],
  ['hunt','Butterflies','🦋','found all three butterflies!',-1],
  ['nap','Moon nap','🌙','had a cosy snooze.',2],
  ['cuddle','Cuddle','♥','is purring happily.',1],
  ['ball','Yarn ball','🧶','batted the yarn ball.',-1],
  ['find','Treasure','🌟','uncovered a hidden star!',0]
 ]
 const rooms=[[0,'Window seat'],[1,'Garden'],[2,'Beach'],[3,'Fireside']]
 const data=c.campInfo??={visits:0,room:1,decor:'None',friends:{}}
 data.friends??={}
 let pal=-1,active=null,count=0,needed=0,token=0,moving=api.motion()
 c.stars??=0;c.energy??=3
 stage.classList.add('pl-play')
 const items=document.createElement('div');items.className='pl-items';stage.append(items)
 const room=async()=>{
  const n=++token
  const next=surface(900,900)
  const old=stage.querySelector('canvas');old.replaceWith(next);cv=next
  cv.setAttribute('aria-label',title(c)+' in camp')
  const scene={...c,scene:data.room}
  try{
   if(pal<0)await api.portrait(cv,scene,moving)
   else{
    const t={...fresh(c),cats:[shot(c,33,92,64),shot(friends[pal],72,94,58)]}
    const all=await Promise.all([decode('bg'+data.room+'.webp'),...t.cats.map(a=>api.cutout(a.cat))])
    if(n===token)drawPhoto(cv,t,all[0],all.slice(1))
   }
  }catch{tell('This room could not load. Try a different room.')}
 }
 const panel=()=>{
  const f=friends[pal],name=title(c),mood=c.personality||['Curious','Gentle','Playful','Brave'][c.coat%4]
  top.innerHTML=btn('motion',moving?'Pause motion':'Allow motion',moving)
  body.innerHTML=`<div class="pl-stats"><b>${esc(name)} · ${esc(mood)}</b><div>★ ${c.stars} stars &nbsp; Energy ${c.energy}/5</div></div>
  <div class="pl-games">${games.map(([key,label,symbol])=>btn(key,'<span aria-hidden="true">'+symbol+'</span>'+label,active?.[0]===key)).join('')}</div>
  ${active?'<div class="pl-row">'+btn('catch','Help me catch it')+btn('stop','Finish play')+'</div>':''}
  ${select('room','Room',rooms,data.room)}
  ${select('decor','Decor',['None','Plant','Basket','Cushion','Teddy'].map(s=>[s,s]),data.decor)}
  ${select('pal','Playmate',[[-1,'Just '+name],...friends.map((a,j)=>[j,title(a)])],pal)}
  <p>${f?esc(title(f))+' · '+(data.friends[f.id]||0)+' shared adventures.':friends.length?'Invite another cat from your Gallery.':'Save a second cat to invite a playmate.'}</p>`
  foot.innerHTML=btn('save','Save camp progress',null,'pl-main')
  stage.querySelector('.pl-decor')?.remove()
  if(data.decor!=='None'){
   const prop=document.createElement('span');prop.className='pl-decor'
   prop.textContent=({Plant:'🪴',Basket:'🧺',Cushion:'🛋️',Teddy:'🧸'})[data.decor];stage.append(prop)
  }
 }
 function stop(){active=null;items.replaceChildren();count=0}
 function sound(key){try{Promise.resolve(api.playCat(c,key)).catch(()=>{})}catch{}}
 function earn(g){
  stop()
  c.stars+=['hunt','play','find','ball'].includes(g[0])?3:1
  c.energy=clamp(c.energy+g[4],0,5);data.visits++
  if(friends[pal]){const id=friends[pal].id;data.friends[id]=(data.friends[id]||0)+1}
  sound(g[0]==='ball'?'play':g[0]==='find'?'hunt':g[0])
  tell(title(c)+' '+g[3])
  if(moving){
   const token=document.createElement('span');token.className='pl-reward';token.textContent=g[2];stage.append(token)
   token.animate([{transform:'translateY(0)'},{transform:'translateY(-75px)',opacity:0}],{duration:1100}).onfinish=()=>token.remove()
  }
  api.changed();panel()
 }
 function target(){
  const key=active[0],find=key==='find'
  const x=12+Math.random()*76,y=12+Math.random()*73
  items.innerHTML=btn('target',find?'✦':active[2],null,'pl-target')
  const b=items.firstChild;b.style.left=x+'%';b.style.top=y+'%'
  b.setAttribute('aria-label','Catch '+active[1])
  if(find)b.classList.add('pl-hiddenStar')
  if(moving&&!find)b.animate([{translate:'0'},{translate:'6px -8px'},{translate:'0'}],{duration:1800,iterations:Infinity})
  tell('Tap the '+({play:'light',hunt:'butterfly',find:'hidden star',ball:'yarn ball'})[key]+' in the picture. '+count+' of '+needed+' found.')
 }
 root.onclick=async e=>{
  const act=e.target.closest('[data-p]')?.dataset.p
  if(!act){if(e.target===cv&&!active)earn(games[5]);return}
  if(act==='save'){
   try{await api.put({...c,date:Date.now()});tell('Camp progress saved in your Gallery.')}catch{tell('Could not save. Check available storage.')}
   return
  }
  if(act==='motion'){moving=!moving;stop();panel();room();tell('Motion '+(moving?'on.':'off.'));return}
  if(act==='stop'){stop();panel();tell('Ready when you are.');return}
  if((act==='catch'||act==='target')&&active){
   if(++count===needed)earn(active);else target()
   return
  }
  const g=games.find(a=>a[0]===act)
  if(!g)return
  if(['hunt','play','find','ball'].includes(act)){
   stop();active=g;needed=act==='find'?1:3;panel();target()
  }else earn(g)
 }
 root.onchange=e=>{
  const v=e.target.value,key=e.target.dataset.pick
  if(key==='room')data.room=+v
  if(key==='decor')data.decor=v
  if(key==='pal')pal=+v
  stop();panel();room();api.changed();tell('Choose a game or tap your cat for a cuddle.')
 }
 panel();tell('Choose a game or tap your cat for a cuddle.');await room()
}
