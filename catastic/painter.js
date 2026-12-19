import {areas,markings} from './fur.js?v=10'
import {paintGeometry} from './portrait.js?v=10'

const palettes=[
 [['Snow','#fffdf5'],['Cream','#f6d69d'],['Ginger','#dd7727'],['Cinnamon','#a34825'],['Cocoa','#643629'],['Smoke','#8e9097'],['Midnight','#15121b']],
 [['Rose','#ff4080'],['Coral','#ff5245'],['Gold','#ffbd17'],['Mint','#1bc88e'],['Sky','#269bff'],['Violet','#9445ff'],['Bubblegum','#fa8ddd']]
]
const settings={zoom:'Whole',mode:'Body',Body:'Head',Markings:'Tiger stripes',color:'#9445ff',power:82,size:24,mirror:false,erase:false}
let owner,undo=[],redo=[],stroke
const button=(name,action,active=false)=>`<button data-do="paint:${action}" aria-pressed="${active}">${name}</button>`
const slider=(title,key,min,max)=>`<label class="slider">${title}<input data-paint="${key}" type="range" min="${min}" max="${max}" value="${settings[key]}"><output>${settings[key]}${key==='power'?'%':''}</output></label>`
export function painterPanel(c){
 if(owner!==c){settings.zoom='Whole';owner=c;undo=[];redo=[];stroke=null}
 const {mode,color,mirror,erase}=settings, brush=mode==='Brush'
 const items=mode==='Body'?areas:markings
 return `<div class="paintHead"><h2>Fur Painter</h2>${button('Done','done')}</div>
 <div class="tabs">${['Body','Markings','Brush'].map(s=>button(s,s,s===mode)).join('')}</div>
 ${brush?`<div class="row">${button('Paint','pen',!erase)}${button('Eraser','eraser',erase)}${button('Mirror','mirror',mirror)}</div>${slider('Size','size',4,90)}`:
 `<div class="selectArea"><select aria-label="${mode}" data-paint="${mode}">${items.map(s=>'<option '+(settings[mode]===s?'selected':'')+'>'+s+'</option>').join('')}</select>${mode==='Body'?button('Pair sides','mirror',mirror):''}</div>`}
 ${brush?'<div class="row zoom">'+['Whole','Face','Body detail','Paws'].map(z=>button(z,z,z===settings.zoom)).join('')+'</div>':''}
 <div class="swatches"><div>${palettes.map(row=>'<div>'+row.map(([label,v])=>`<button title="${label}" aria-label="${label}" data-do="paint:${v}" style="background:${v}" aria-pressed="${color===v}"></button>`).join('')+'</div>').join('')}</div>
 <label class="wheel">Custom<input data-paint="color" type="color" value="${color}"></label></div>
 ${slider('Intensity','power',1,100)}
 ${brush?'<small>Draw on the kitten. Use the controls below it to scroll.</small>':`<button class="apply" data-do="paint:apply">Apply ${settings[mode].toLowerCase()}</button>`}
 <div class="row history">${button('Undo','undo')}${button('Redo','redo')}${button('Reset paint','reset')}</div>
 <small>${brush?'Mirror copies strokes across the face.':'Left and right follow the picture. Pair sides links matching parts.'} ${c.paint?.length||0} paint layers.</small>`
}
function commit(c,next){
 undo.push(c.paint||[]);if(undo.length>60)undo.shift()
 redo=[];c.paint=next
}
function refresh(c){
 document.querySelector('#panel').innerHTML=painterPanel(c)
 const host=document.querySelector('#art')
 host.classList.toggle('brush',settings.mode==='Brush')
 const zoom=settings.mode==='Brush'?settings.zoom:'Whole'
 const {offset,x}=paintGeometry(c)
 const centre=(offset+x*1.35)/900
 const [scale,u,v]=({Whole:[1,.5,.5],Face:[2.05,centre,.26],'Body detail':[1.85,.5,.55],Paws:[1.65,.5,.79]})[zoom]
 host.style.setProperty('--focus',scale)
 host.style.setProperty('--shift-x',((.5-u)*scale*100)+'%')
 host.style.setProperty('--shift-y',((.5-v)*scale*100)+'%')
 for(const [key,arr] of [['undo',undo],['redo',redo],['reset',c.paint]]){
  document.querySelector('[data-do="paint:'+key+'"]').disabled=!arr?.length
 }
}
export function paintClick(key,c,draw){
 if(stroke)return
 const s=settings
 let changed=false
 if(['Body','Markings','Brush'].includes(key))s.mode=key
 if(['Whole','Face','Body detail','Paws'].includes(key))s.zoom=key
 if(key==='mirror')s.mirror=!s.mirror
 if(key==='eraser'||key==='pen')s.erase=key==='eraser'
 if(key.startsWith('#')){s.color=key;s.erase=false}
 if(key==='apply'){
  const op={key:s[s.mode],color:s.color,power:s.power,mirror:s.mode==='Body'&&s.mirror}
  commit(c,[...c.paint||[],op]);changed=true
 }
 if(key==='undo'&&undo.length){redo.push(c.paint);c.paint=undo.pop();changed=true}
 if(key==='redo'&&redo.length){undo.push(c.paint);c.paint=redo.pop();changed=true}
 if(key==='reset'&&c.paint?.length){commit(c,[]);changed=true}
 refresh(c);if(changed)draw()
}
document.addEventListener('input',({target:t})=>{
 const k=t.dataset.paint
 if(!k)return
 settings[k]=t.type==='range'?Number(t.value):t.value
 if(t.type==='range')t.nextElementSibling.textContent=t.value+(k==='power'?'%':'')
 else if(k==='color'){
  document.querySelectorAll('.swatches button').forEach(b=>b.setAttribute('aria-pressed','false'))
 }else document.querySelector('.apply').textContent='Apply '+t.value.toLowerCase()
})
export function bindBrush(c,draw){
 stroke=null; const host=document.querySelector('#art')
 refresh(c)
 function point(e){
  const {box,op,x,offset}=stroke,side=Math.min(box.width,box.height)
  const u=Math.round(((e.clientX-box.left-(box.width-side)/2)*900/side-offset)/1.35-x)
  const v=Math.round(((e.clientY-box.top-(box.height-side)/2)*900/side-37)/1.35)
  const pts=op.points,i=pts.length
  if(i&&pts[i-2]===u&&pts[i-1]===v)return
  pts.push(u,v)
  const g=stroke.ink
  for(const sign of op.mirror?[1,-1]:[1]){
   g.beginPath();g.moveTo(x+sign*(i?pts[i-2]:u),i?pts[i-1]:v);g.lineTo(x+sign*u+.01,v);g.stroke()
  }
 }
 function preview(){
  if(!stroke)return
  const {ink,layer,visible,offset,op}=stroke
  visible.clearRect(0,0,900,900)
  visible.globalCompositeOperation='source-over'
  visible.drawImage(layer,offset,37,810,810)
  visible.globalCompositeOperation='source-in'
  visible.drawImage(ink.canvas,offset,37,810,810)
  visible.canvas.style.opacity=op.erase?.45:op.power/100
 }
 host.onpointerdown=e=>{
  if(stroke||!host.classList.contains('brush')||e.button!==0||!e.isPrimary)return
  const base=host.querySelector('canvas')
  if(!base?.furLayer)return
  e.preventDefault();host.setPointerCapture(e.pointerId)
  const {color,power,size,mirror,erase}=settings
  const op={color,power,size,mirror,erase,points:[]}
  const visible=document.createElement('canvas'),ink=document.createElement('canvas')
  visible.width=visible.height=900;ink.width=ink.height=600
  visible.style.pointerEvents='none';host.append(visible)
  const g=ink.getContext('2d');g.lineWidth=size;g.lineCap='round';g.strokeStyle=erase?'white':color
  stroke={id:e.pointerId,box:base.getBoundingClientRect(),op,layer:base.furLayer,ink:g,visible:visible.getContext('2d'),...paintGeometry(c)}
  point(e);preview()
 }
 host.onpointermove=e=>{
  if(stroke?.id!==e.pointerId)return
  const points=e.getCoalescedEvents?.()
  if(points?.length)points.forEach(point);else point(e)
  preview()
 }
 function end(e){
  if(stroke?.id!==e.pointerId)return
  if(e.type==='pointerup')point(e)
  const op=stroke.op;stroke.visible.canvas.remove();stroke=null
  if(e.type!=='pointercancel'){commit(c,[...c.paint||[],op]);draw();refresh(c)}
 }
 host.onpointerup=host.onpointercancel=host.onlostpointercapture=end
}
