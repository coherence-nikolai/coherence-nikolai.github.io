import {areas,markings,brushes,finishes,renderStroke} from './fur.js?v=13'
import {paintGeometry} from './portrait.js?v=13'
export {safePaint} from "./fur.js?v=13"

const palettes=[
 [['Snow','#fffdf5'],['Cream','#f6d69d'],['Ginger','#dd7727'],['Cinnamon','#a34825'],['Cocoa','#643629'],['Smoke','#8e9097'],['Midnight','#15121b']],
 [['Rose','#ff4080'],['Coral','#ff5245'],['Gold','#ffbd17'],['Mint','#1bc88e'],['Sky','#269bff'],['Violet','#9445ff'],['Bubblegum','#fa8ddd']]
]
const s={mode:'Body',Body:'Head',Markings:'Tiger stripes',color:'#9445ff',end:'#ffb55a',finish:'Solid',brush:'Round',soft:0,power:82,size:24,mirror:false,erase:false,pick:false,layer:0,zoom:'Whole'}
let owner,undo=[],redo=[],stroke,pose,photoColours=[],message='',custom=[],bank=1,saveKey='catastic-colours-1'
function openPalette(n){
 bank=n;saveKey='catastic-colours-'+bank;custom=[]
 try{custom=JSON.parse(localStorage.getItem(saveKey)).filter(v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)).slice(0,14)}catch{}
}
openPalette(1)
const $=k=>document.querySelector(k)
const button=(name,a,active=false)=>`<button type="button" data-do="paint:${a}" aria-pressed="${active}">${name}</button>`
const slider=(title,k,min,max)=>`<label class="slider">${title}<input data-paint="${k}" type="range" min="${min}" max="${max}" value="${s[k]}"><output>${s[k]}${k==='size'?'':'%'}</output></label>`
const select=(title,k,options)=>`<select aria-label="${title}" data-paint="${k}">${options.map(t=>'<option '+(s[k]===t?'selected':'')+'>'+t+'</option>').join('')}</select>`
const colorRow=(arr)=>'<div>'+arr.map(([label,v])=>`<button title="${label}" aria-label="${label}" data-do="paint:${v}" style="background:${v}" aria-pressed="${s.color===v}"></button>`).join('')+'</div>'
const swatchList=arr=>arr.length?'<div class="swatches"><div>'+colorRow(arr.slice(0,7).map(v=>[v,v]))+(arr.length>7?colorRow(arr.slice(7).map(v=>[v,v])):'')+'</div></div>':''
function layerTools(c){
 const ops=c.paint||[]
 if(!ops.length)return '<p>Apply a colour or draw a stroke first.</p>'
 s.layer=Math.max(0,Math.min(s.layer,ops.length-1))
 const o=ops[s.layer]
 return `<div class="selectArea"><select aria-label="Paint layer" data-paint="layer">${ops.map((op,i)=>`<option value="${i}" ${i===s.layer?'selected':''}>${i+1} · ${op.erase?'Eraser':op.key||op.brush||'Round'} ${op.hidden?'(hidden)':''}</option>`).reverse().join('')}</select>${button(o.hidden?'Show':'Hide','visibility')}</div>
 <div class="row">${button('Raise','raise')}${button('Lower','lower')}${button('Copy','duplicate')}${button('Delete','remove')}</div>`
}
function tools(c){
 if(s.mode==='Layers')return layerTools(c)
 if(s.mode==='Brush')return `<div class="row">${button('Paint','pen',!s.erase&&!s.pick)}${button('Eraser','eraser',s.erase)}${button('Mirror','mirror',s.mirror)}${button('Sample','sample',s.pick)}</div>
 <div class="row zoom">${['Whole','Face','Body detail','Paws'].map(z=>button(z,z,z===s.zoom)).join('')}</div>
 <small>${s.pick?'Tap the portrait to sample a colour.':'Draw with one finger. Pinch or pan with two.'}</small>
 <div class="selectArea">${select('Brush style','brush',brushes)}${slider('Size','size',4,100)}</div>
 ${s.brush==='Round'||s.erase?slider('Softness','soft',0,100):''}`
 return `<div class="selectArea">${select(s.mode,s.mode,s.mode==='Body'?areas:markings)}${s.mode==='Body'?button('Pair sides','mirror',s.mirror):''}</div>`
}
function chooseLayer(c){
 const o=c.paint?.[s.layer]
 if(o)Object.assign(s,{color:o.color,power:o.power,end:o.end||'#ffb55a',finish:o.finish||'Solid'})
}
export function painterPanel(c){
 if(owner!==c){owner=c;undo=[];redo=[];pose=null;stroke=null;s.zoom='Whole';s.layer=(c.paint?.length||1)-1;message='';s.pick=false;if(s.mode==='Layers')chooseLayer(c)}
 const brush=s.mode==='Brush',layers=s.mode==='Layers'
 return `<div class="paintHead"><h2>Fur Painter</h2>${button('Done','done')}</div>
 <div class="tabs paintTabs">${['Body','Markings','Brush','Layers'].map(t=>button(t,t,t===s.mode)).join('')}</div>
 ${tools(c)}
 <div class="swatches"><div>${palettes.map(colorRow).join('')}</div>
 <label class="wheel">Custom<input data-paint="color" type="color" value="${s.color}"></label></div>
 <div class="selectArea">${select('Colour finish','finish',finishes)}${s.finish==='Gradient'?'<label class="wheel">To<input type="color" data-paint="end" value="'+s.end+'"></label>':''}${slider('Intensity','power',1,100)}</div>
 ${brush||layers&&!c.paint?.length?'':`<button class="apply" data-do="paint:apply">${layers?'Update layer':'Apply '+s[s.mode].toLowerCase()}</button>`}
 <div class="row history">${button('Undo','undo')}${button('Redo','redo')}${button('Reset paint','reset')}</div>
 <small role="status">${message||((c.paint?.length||0)+' paint layers · Left and right follow the picture.')}</small>
 <details class="palettes" ${s.expanded?'open':''}><summary>My colours &amp; photo matching</summary>
 <div class="row">${[1,2,3].map(n=>button('Palette '+n,'bank'+n,n===bank)).join('')}</div>
 <div class="row">${button('Save colour','saveTint')}${button('Forget colour','forgetTint')}</div>
 ${swatchList(custom)}
 <label class="paletteFile">Sample a photo<input type="file" accept="image/*" id="palettePhoto"></label>
 <small>Choose a close-up of the fur. Only the colours are extracted, here on your device.</small>
 ${swatchList(photoColours)}</details>`
}
function commit(c,next){
 undo.push(c.paint||[]);if(undo.length>60)undo.shift()
 redo=[];c.paint=next
}
function view(host,c){
 const {offset,x}=paintGeometry(c)
 const centre=(offset+x*1.35)/900
 const [scale,u,v]=({Whole:[1,.5,.5],Face:[2.05,centre,.26],'Body detail':[1.85,.5,.55],Paws:[1.65,.5,.79]})[s.zoom]||[1,.5,.5]
 const {z,a,b}=pose||{z:scale,a:(.5-u)*scale,b:(.5-v)*scale}
 host.style.setProperty('--focus',z)
 host.style.setProperty('--shift-x',a*100+'%')
 host.style.setProperty('--shift-y',b*100+'%')
}
function refresh(c){
 const open=$('#panel .palettes')?.open
 if(open!==undefined)s.expanded=open
 $('#panel').innerHTML=painterPanel(c)
 const host=$('#art')
 host.classList.toggle('brush',s.mode==='Brush')
 view(host,c)
 for(const [key,arr] of [['undo',undo],['redo',redo],['reset',c.paint]]){
  $('[data-do="paint:'+key+'"]').disabled=!arr?.length
 }
}
export function paintClick(key,c,draw){
 if(stroke)return
 let changed=false
 message=''
 if(['Body','Markings','Brush','Layers'].includes(key)){
  s.mode=key;s.pick=false
  if(key==='Layers'){s.layer=(c.paint?.length||1)-1;chooseLayer(c)}
 }
 if(['Whole','Face','Body detail','Paws'].includes(key)){s.zoom=key;pose=null}
 if(key==='mirror')s.mirror=!s.mirror
 if(key==='eraser'||key==='pen'){s.erase=key==='eraser';s.pick=false}
 if(key==='sample')s.pick=!s.pick
 if(/^#[0-9a-f]{6}$/i.test(key)){s.color=key;s.erase=s.pick=false}
 if(/^bank[123]$/.test(key))openPalette(Number(key.slice(-1)))
 if(key==='saveTint'||key==='forgetTint'){
  custom=custom.filter(v=>v!==s.color)
  if(key==='saveTint')custom.unshift(s.color)
  custom=custom.slice(0,14)
  try{localStorage.setItem(saveKey,JSON.stringify(custom))}catch{message='Colours will last for this session only.'}
 }
 const ops=[...c.paint||[]],i=s.layer,op=ops[i]
 const ink={color:s.color,end:s.end,finish:s.finish,power:s.power}
 if(key==='apply'&&s.mode!=='Layers'){
  s.layer=ops.length;commit(c,[...ops,{...ink,key:s[s.mode],mirror:s.mode==='Body'&&s.mirror}]);changed=true
 }else if(op&&['visibility','raise','lower','remove','duplicate','apply'].includes(key)){
  if(key==='apply')ops[i]={...op,...ink}
  if(key==='visibility')ops[i]={...op,hidden:!op.hidden}
  if(key==='remove'){ops.splice(i,1);s.layer=Math.max(0,i-1)}
  if(key==='duplicate'){ops.splice(i+1,0,{...op});s.layer++}
  if(key==='raise'||key==='lower'){
   const j=i+(key==='raise'?1:-1)
   if(!ops[j])return
   ops[i]=ops[j];ops[j]=op;s.layer=j
  }
  commit(c,ops);changed=true;chooseLayer(c)
 }
 if(key==='undo'&&undo.length){redo.push(c.paint);c.paint=undo.pop();changed=true}
 if(key==='redo'&&redo.length){undo.push(c.paint);c.paint=redo.pop();changed=true}
 if(key==='reset'&&c.paint?.length){commit(c,[]);changed=true}
 if(changed&&s.mode==='Layers'){s.layer=Math.max(0,Math.min(s.layer,c.paint.length-1));chooseLayer(c)}
 refresh(c);if(changed)draw()
}
const hex=rgb=>'#'+[...rgb].slice(0,3).map(n=>Math.round(n).toString(16).padStart(2,'0')).join('')
document.addEventListener('input',({target:t})=>{
 const k=t.dataset.paint
 if(!k||!owner)return
 s[k]=t.type==='range'||k==='layer'?Number(t.value):t.value
 if(t.type==='range')t.nextElementSibling.textContent=t.value+(k==='size'?'':'%')
 else if(k==='color'){
  document.querySelectorAll('.swatches button').forEach(b=>b.setAttribute('aria-pressed','false'))
 }else if(k==='end')return
 else if(k==='layer'){chooseLayer(owner);refresh(owner)}
 else if(k==='finish'||k==='brush'){if(k==='brush')s.pick=s.erase=false;refresh(owner)}
 else $('#panel .apply').textContent='Apply '+t.value.toLowerCase()
})
document.addEventListener('change',async({target:t})=>{
 if(t.id!=='palettePhoto'||!t.files?.length)return
 const url=URL.createObjectURL(t.files[0])
 try{
  const im=new Image();im.src=url;await im.decode()
  if(!t.isConnected)return
  const ctx=document.createElement('canvas').getContext('2d')
  ctx.drawImage(im,0,0,96,96)
  const data=ctx.getImageData(0,0,96,96).data,bins=new Map()
  for(let i=0;i<data.length;i+=4){
   if(data[i+3]<160)continue
   const key=(data[i]>>5)*64+(data[i+1]>>5)*8+(data[i+2]>>5)
   const bin=bins.get(key)||[0,0,0,0]
   for(let j=0;j<3;j++)bin[j]+=data[i+j]
   bin[3]++;bins.set(key,bin)
  }
  photoColours=[...bins.values()].sort((a,b)=>b[3]-a[3]).slice(0,7).map(b=>hex(b.slice(0,3).map(n=>n/b[3])))
  message=photoColours.length?'Choose a sampled colour below.':'No visible colours found.'
 }catch{message='Try a JPEG or PNG photo.'}
 finally{URL.revokeObjectURL(url);if(t.isConnected)refresh(owner)}
})
export function bindBrush(c,draw){
 stroke=null
 const host=$('#art'),fingers=new Map()
 let pinch,gesture=false
 refresh(c)
 function gestureInfo(){
  const [a,b]=fingers.values()
  return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(6,Math.hypot(a.x-b.x,a.y-b.y))}
 }
 function beginPinch(){
  stroke?.visible.canvas.remove();stroke=null;gesture=true
  const area=host.getBoundingClientRect(),box=host.querySelector('canvas').getBoundingClientRect()
  const {x,y,d}=gestureInfo()
  pinch={area,d,z:box.width/area.width,u:(x-box.left)/box.width,v:(y-box.top)/box.height}
 }
 function pinchMove(){
  const {area,d,z,u,v}=pinch,now=gestureInfo()
  const scale=Math.min(5,Math.max(1,z*now.d/d))
  const clamp=x=>Math.max((1-scale)/2,Math.min((scale-1)/2,x))
  pose={z:scale,a:clamp((now.x-area.left)/area.width-.5-(u-.5)*scale),b:clamp((now.y-area.top)/area.height-.5-(v-.5)*scale)}
  view(host,c)
 }
 function point(e){
  const {box,op,x,offset}=stroke,side=Math.min(box.width,box.height)
  const u=Math.round(((e.clientX-box.left-(box.width-side)/2)*900/side-offset)/1.35-x)
  const v=Math.round(((e.clientY-box.top-(box.height-side)/2)*900/side-37)/1.35)
  if(Math.abs(u)>3000||Math.abs(v)>3000)return
  const pts=op.points,i=pts.length
  if(i&&pts[i-2]===u&&pts[i-1]===v)return
  pts.push(u,v)
 }
 function preview(){
  if(!stroke?.op.points.length)return
  const {ink,layer,visible,offset,op,x}=stroke
  ink.clearRect(0,0,600,600)
  renderStroke(ink,op,x)
  visible.clearRect(0,0,900,900)
  visible.globalCompositeOperation='source-over'
  visible.drawImage(layer,offset,37,810,810)
  visible.globalCompositeOperation='source-in'
  visible.drawImage(ink.canvas,offset,37,810,810)
  visible.canvas.style.opacity=op.erase?.45:op.power/100
 }
 host.onpointerdown=e=>{
  if(!host.classList.contains('brush')||e.button!==0)return
  const base=host.querySelector('canvas')
  if(!base?.furLayer)return
  e.preventDefault();host.setPointerCapture(e.pointerId)
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(fingers.size===2){beginPinch();return}
  if(gesture||stroke||!e.isPrimary)return
  const box=base.getBoundingClientRect()
  if(s.pick){
   const side=Math.min(box.width,box.height)
   const u=Math.floor((e.clientX-box.left-(box.width-side)/2)*base.width/side)
   const v=Math.floor((e.clientY-box.top-(box.height-side)/2)*base.height/side)
   if(u>=0&&u<base.width&&v>=0&&v<base.height){
    s.color=hex(base.getContext('2d').getImageData(u,v,1,1).data);s.pick=s.erase=false
    message='Sampled '+s.color;refresh(c)
   }
   return
  }
  const {color,end,finish,brush,power,size,soft,mirror,erase}=s
  const op={color,end,finish,brush,power,size,soft,mirror,erase,points:[]}
  const visible=document.createElement('canvas'),ink=document.createElement('canvas')
  visible.width=visible.height=900;ink.width=ink.height=600
  visible.style.pointerEvents='none';host.append(visible)
  const g=ink.getContext('2d')
  stroke={id:e.pointerId,box,op,layer:base.furLayer,ink:g,visible:visible.getContext('2d'),...paintGeometry(c)}
  point(e);if(op.points.length)preview()
 }
 host.onpointermove=e=>{
  if(!fingers.has(e.pointerId))return
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(gesture){if(fingers.size===2&&pinch)pinchMove();return}
  if(stroke?.id!==e.pointerId)return
  const points=e.getCoalescedEvents?.()
  if(points?.length)points.forEach(point);else point(e)
  if(typeof requestAnimationFrame==='undefined'){preview();return}
  if(stroke.queued)return
  const pending=stroke
  pending.queued=true
  requestAnimationFrame(()=>{if(pending===stroke){pending.queued=false;preview()}})
 }
 function end(e){
  fingers.delete(e.pointerId)
  if(gesture){if(!fingers.size){gesture=false;pinch=null}else if(fingers.size===2)beginPinch();return}
  if(stroke?.id!==e.pointerId)return
  if(e.type==='pointerup')point(e)
  const op=stroke.op;stroke.visible.canvas.remove();stroke=null
  if(e.type!=='pointercancel'&&op.points.length){s.layer=c.paint?.length||0;message='';commit(c,[...c.paint||[],op]);draw();refresh(c)}
 }
 host.onpointerup=host.onpointercancel=host.onlostpointercapture=end
}
