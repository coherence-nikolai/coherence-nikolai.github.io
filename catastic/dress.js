// Fit wardrobe pieces to eye and neck landmarks on the 600px cat layer.
// Drawn order is preserved for cards, collection thumbnails and saved looks.
const shelf=[
 ['Ruby bow','Neck','bow',120],['Sea bell','Neck','collar',190],
 ['Crown','Hats','hat',139],['Scarf','Neck','scarf',218],
 ['Shades','Face','glasses',183],['Flowers','Hats','hat',215],
 ['Wizard','Hats','hat',146],['Pearls','Neck','collar',188],
 ['Sky bow','Neck','bow',120],['Heart','Neck','collar',192],
 ['Beanie','Hats','hat',210],['Cowboy','Hats','hat',221],
 ['Santa','Hats','hat',181],['Party','Hats','hat',115],
 ['Gold rims','Face','glasses',173],['Detective','Hats','hat',207],
 ['Angel','Wings','back',560],['Dragon','Wings','back',570],
 ['Bandana','Neck','scarf',205],['Cape','Wings','back',486]
]
const limits={x:[-150,150,0],y:[-155,155,0],angle:[-180,180,0],size:[35,175,100]}
const clean=(s)=>String(s??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]))
const defaults=id=>({id,size:100,x:0,y:0,angle:0,tint:''})
export function safeOutfit(value){
 if(!Array.isArray(value))return []
 const parts=[]
 for(const v of value.slice(0,shelf.length)){
  if(!v||!Number.isInteger(v.id)||!shelf[v.id]||parts.some(p=>v.id===p.id))continue
  const p=defaults(v.id)
  for(const [key,[lo,hi,def]] of Object.entries(limits)){
   p[key]=Number.isFinite(v[key])?Math.max(lo,Math.min(hi,Math.round(v[key]))):def
  }
  if(typeof v.tint==='string'&&/^#[0-9a-f]{6}$/i.test(v.tint))p.tint=v.tint
  parts.push(p)
 }
 return parts
}
const pieces=c=>c.outfit==null ?
 (c.extra===1?[defaults(0)]:c.extra===2?[{...defaults(0),tint:'#31be9c'}]:c.extra===3?[defaults(1)]:[]) : safeOutfit(c.outfit)
const sourceCache=new Map()
function asset(id){
 if(!sourceCache.has(id)){
  const im=new Image()
  im.src='acc'+id+'.webp'
  sourceCache.set(id,im.decode().then(()=>im).catch(()=>{sourceCache.delete(id);return null}))
 }
 return sourceCache.get(id)
}
function position(part,c,[left,right,x,y],image){
 const [, ,kind,w]=shelf[part.id],angle=Math.atan2(right[1]-left[1],right[0]-left[0])
 const fur=[1,1.05,.96][c.fur]||1,eyeY=(left[1]+right[1])/2
 const scale=Math.max(.85,Math.min(1.13,Math.hypot(right[0]-left[0],right[1]-left[1])/76))
 let width=w,midX=x,midY=y,r=angle
 if(kind==='glasses'){
  width*=Math.hypot(right[0]-left[0],right[1]-left[1])/76
  midX=(left[0]+right[0])/2;midY=eyeY
 }else if(kind==='hat'){
  const base=eyeY-41*scale
  width=Math.min(w*scale,(base-7)*image.width/image.height)
  midY=base-width*image.height/image.width/2
  if(part.id===5){width=226*scale;midY=base-43*scale}
 }else if(kind==='back'){
  midX=x-21;midY=part.id===19?410:303;r=0
  width=Math.min(w,(600-midX-5)*2,midX*2-8,(part.id===19?358:421)*image.width/image.height)
 }else{
  width*=fur*(.6+.4*scale)*(c.coat>=50&&kind!=='bow'?1.08:1)
  if(kind==='collar')midY=y+width*image.height/image.width*(part.id===7?-.24:.23)
  if(kind==='scarf')midY=y+width*image.height/image.width*(part.id===18?.13:.21)
 }
 let height=width*image.height/image.width
 // Let the cape flare out from behind the body without covering the paws.
 if(part.id===19){midX=Math.min(345,x-22);width=Math.min(506,(596-midX)*2);height=344;midY=395}
 const k=part.size/100
 return {x:midX+part.x,y:midY+part.y,w:width*k,h:height*k,angle:r+part.angle*Math.PI/180,kind}
}
function layerContext(w,h){
 const cv=document.createElement('canvas');cv.width=Math.ceil(w);cv.height=Math.ceil(h)
 return cv.getContext('2d')
}
function texture(img,p,fit){
 const f=layerContext(fit.w,fit.h),{width:w,height:h}=f.canvas
 f.drawImage(img,0,0,w,h)
 const neck=['scarf','collar'].includes(fit.kind)
 if(p.tint||neck||p.id===5){
  const cut=({3:.31,5:.41,7:.48,9:.16,18:.41})[p.id]
  const px=f.getImageData(0,0,w,h),d=px.data,rgb=p.tint.match(/[a-f\d]{2}/gi)?.map(v=>parseInt(v,16))
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const off=(j*w+i)*4
   if(!d[off+3])continue
   // Hide the far loop of an accessory that wraps behind the neck or ears.
   if(cut){
    const f=i/w
    const edge=h*(cut-.12*(2*f-1)**2)
    d[off+3]*=Math.min(1,Math.max(0,(j-edge)/5))
   }
   if(rgb){
    const light=(d[off]*.29+d[off+1]*.56+d[off+2]*.15)/255
    for(let k=0;k<3;k++)d[off+k]=rgb[k]*Math.min(1,1.58*light+.09)+Math.pow(light,3)*146
   }
   if(neck){
    // Feather joins where the strap disappears amongst the whiskers.
    const dist=Math.min(i,w-1-i),edge=1+Math.sin(j*2)*1.8+Math.sin(j*.47)*1.6
    d[off+3]*=Math.max(0,Math.min(1,(dist-edge)/(.065*w)))
   }
  }
  f.putImageData(px,0,0)
 }
 return f.canvas
}
export async function dressArt(canvas,c,face){
 const items=pieces(c)
 if(!items.length)return canvas
 const p=canvas.getContext('2d'),images=await Promise.all(items.map(a=>asset(a.id)))
 items.forEach((part,i)=>{
  const img=images[i];if(!img)return
  const fit=position(part,c,face,img)
  p.save()
  p.translate(fit.x,fit.y);p.rotate(fit.angle)
  if(fit.kind==='back')p.globalCompositeOperation='destination-over'
  else{p.shadowColor='rgba(48,22,9,.49)';p.shadowOffsetY=fit.kind==='glasses'?2:4;p.shadowBlur=6}
  const cloth=texture(img,part,fit)
  p.drawImage(cloth,-fit.w/2,-fit.h/2,fit.w,fit.h)
  if(part.id===19){
   // The shoulder clasp sits over the chest, the train behind the paws.
   p.globalCompositeOperation='source-over'
   const k=part.size/100
   p.translate(face[2]+part.x-fit.x,face[3]+part.y-fit.y)
   p.scale(k,k)
   p.shadowColor='#34120b66';p.shadowBlur=5;p.shadowOffsetY=3
   p.beginPath()
   p.moveTo(-235,-64);p.quadraticCurveTo(0,36,235,-64)
   p.lineTo(240,220);p.lineTo(132,210)
   p.bezierCurveTo(103,115,48,21,0,15)
   p.bezierCurveTo(-48,21,-103,115,-132,210)
   p.lineTo(-240,220);p.closePath();p.clip()
   p.drawImage(cloth,-208,-54,416,281)
  }
  p.restore()
 })
 return canvas
}
const stash='catastic-outfits-v1'
function saved(){
 try{
  const list=JSON.parse(localStorage.getItem(stash)||'[]')
  return Array.isArray(list)?list.filter(m=>m&&typeof m.name==='string'&&Array.isArray(m.outfit)).map(m=>({name:m.name.slice(0,36),outfit:safeOutfit(m.outfit)})):[]
 }catch{return []}
}
const state=new WeakMap()
function session(c){
 if(!state.has(c))state.set(c,{tab:'All',page:0,focus:pieces(c).at(-1)?.id,layer:false,undo:null,save:false,adjust:false,message:''})
 return state.get(c)
}
function action(label,cmd,active,cls=''){
 return '<button type="button" class="'+cls+'" data-fit="'+cmd+'"'+(active===undefined?'':' aria-pressed="'+active+'"')+'>'+label+'</button>'
}
function fitSlider(p,key,label){
 const [lo,hi]=limits[key]
 return '<label class="fit-range">'+label+'<input type="range" data-size="'+key+'" min="'+lo+'" max="'+hi+'" value="'+p[key]+'"><output>'+readout(key,p[key])+'</output></label>'
}
const readout=(key,n)=>n+(key==='angle'?'°':key==='size'?'%':'')
function content(c){
 const v=session(c),items=pieces(c),p=items.find(q=>q.id===v.focus)||items.at(-1)
 if(p)v.focus=p.id
 const ids=shelf.map((_,id)=>id).filter(id=>v.tab==='All'||shelf[id][1]===v.tab)
 const pages=Math.ceil(ids.length/4)
 const label=v.save?'Wardrobe':'My outfits ›'
 let s='<div class="fit-row fit-title">'+(items.length?action('Clear all','clear',undefined,'fit-clear'):'<h2>Dress</h2>')+(v.undo?action('Undo','undo',undefined,'fit-text'):'')+action(label,'saved',undefined,'fit-text')+'</div>'
 if(v.save){
  const list=saved()
  s+='<div class="fit-presets"><label>Outfit name<input maxlength="36" class="fit-name" placeholder="A favourite look"></label>'+action('Save outfit','store',undefined,'fit-save')+'</div>'
  if(!list.length)s+='<small>Save the current look here, then use it on any cat.</small>'
  s+=list.map((m,i)=>'<div class="fit-row fit-preset">'+action('<img src="acc'+(m.outfit.at(-1)?.id||0)+'.webp" alt="">'+clean(m.name),'wear:'+i)+action('Delete','delete:'+i,undefined,'fit-text')+'</div>').join('')
 }else{
  s+='<div class="fit-row fit-tabs">'+['All','Hats','Neck','Face','Wings'].map(t=>action(t,'tab:'+t,v.tab===t)).join('')+'</div>'
  s+='<div class="fit-grid">'+ids.slice(v.page*4,v.page*4+4).map(id=>{
   const worn=items.some(a=>a.id===id)
   return action('<span><img src="acc'+id+'.webp" alt="">'+(worn?'<b aria-hidden="true">×</b>':'')+'</span>'+shelf[id][0],'item:'+id,worn,'fit-tile')
  }).join('')+'</div>'
  if(pages>1)s+='<div class="fit-row fit-pages">'+action('‹ Back','prev')+'<span>'+(v.page+1)+' / '+pages+'</span>'+action('More ›','next')+'</div>'
  s+='<div class="fit-row fit-options"><small>Tap again to remove</small>'+action(v.layer?'Layering on':'Layering off','layer',v.layer)+'</div>'
  if(p){
   s+='<div class="fit-row fit-worn"><select aria-label="Adjust an item">'+items.map(a=>'<option value="'+a.id+'" '+(a.id===p.id?'selected':'')+'>'+shelf[a.id][0]+'</option>').join('')+'</select>'+action('Adjust','adjust',v.adjust)+action('Remove','remove',undefined,'fit-text')+'</div>'
   s+=fitSlider(p,'size','Fit')
   if(v.adjust){
    s+=fitSlider(p,'x','Across')+fitSlider(p,'y','Height')+fitSlider(p,'angle','Rotate')
    s+='<div class="fit-row fit-tools">'+action('Reset fit','reset')+(items.length>1?action('Bring forward','top'):'')+'</div>'
   }
   const colours=['#df4437','#14889d','#e3bc72','#ee9bba','#6055af']
   s+='<div class="fit-row fit-tint">'+action('Original','tint:',!p.tint,'fit-natural')+colours.map((hex,i)=>action('<span aria-label="'+['Coral','Teal','Gold','Blush','Violet'][i]+'" style="background:'+hex+'"></span>','tint:'+hex,p.tint===hex,'fit-dot')).join('')+'<input type="color" aria-label="Custom colour" value="'+(p.tint||'#c43a32')+'"></div>'
   s+=action('Save outfit','saved',undefined,'fit-save')
  }
 }
 return s+'<div role="status" class="fit-msg">'+clean(v.message)+'</div>'
}
export function dressPanel(c){return '<div class="cat-dress">'+content(c)+'</div>'}
export function bindDress(c,onChange){
 const root=document.querySelector('#panel .cat-dress')
 if(!root)return
 const v=session(c)
 function refresh(){root.innerHTML=content(c)}
 function update(items){c.outfit=safeOutfit(items);c.extra=0;onChange()}
 root.oninput=e=>{
  const t=e.target,items=pieces(c),active=items.find(q=>q.id===v.focus)
  if(!active)return
  if(t.dataset.size){
   const k=t.dataset.size
   active[k]=Number(t.value);t.nextElementSibling.textContent=readout(k,active[k]);update(items)
  }else if(t.type==='color'){
   active.tint=t.value;update(items)
   root.querySelectorAll('.fit-tint button').forEach(b=>b.setAttribute('aria-pressed','false'))
  }
 }
 root.onchange=e=>{
  if(e.target.tagName==='SELECT'){v.focus=Number(e.target.value);refresh()}
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-fit]');if(!b)return
  e.stopPropagation()
  let items=pieces(c),active=items.find(q=>q.id===v.focus)
  const [cmd,arg]=b.dataset.fit.split(':'),n=Number(arg)
  const count=Math.ceil(shelf.filter(a=>v.tab==='All'||v.tab===a[1]).length/4)
  v.message=''
  if(cmd==='tab'){v.tab=arg;v.page=0}
  else if(cmd==='next'||cmd==='prev')v.page=(v.page+count+(cmd==='next'?1:-1))%count
  else if(cmd==='layer')v.layer=!v.layer
  else if(cmd==='undo'&&v.undo){v.focus=v.undo.at(-1)?.id;update(v.undo);v.undo=null}
  else if(cmd==='adjust')v.adjust=!v.adjust
  else if(cmd==='saved')v.save=!v.save
  else if(cmd==='store'||cmd==='delete'){
   const list=saved()
   if(cmd==='store'){
    if(!items.length){root.querySelector('.fit-msg').textContent='Choose an item first.';return}
    const name=root.querySelector('.fit-name').value.trim()||'Outfit '+(list.length+1)
    list.unshift({name,outfit:items})
   }else{
    if(!list[n]||!confirm('Remove this saved look? The cats wearing it will keep their outfits.'))return
    list.splice(n,1)
   }
   try{localStorage.setItem(stash,JSON.stringify(list));v.message=cmd==='store'?'Outfit saved on this device.':'Saved look removed.'}
   catch{v.message='This browser could not store the change.'}
  }else{
   v.undo=safeOutfit(items)
   if(cmd==='item'){
    if(items.some(a=>a.id===n)){
     items=items.filter(a=>a.id!==n)
    }else{
     if(!v.layer)items=items.filter(a=>shelf[a.id][1]!==shelf[n][1])
     v.focus=n
     if(shelf[n][2]==='back')items.unshift(defaults(n))
     else items.push(defaults(n))
    }
   }else if(cmd==='wear'){
    const preset=saved()[n];if(!preset)return
    items=preset.outfit;v.focus=items.at(-1)?.id;v.save=false
   }else if(active){
    if(cmd==='remove')items=items.filter(q=>q!==active)
    if(cmd==='clear')items=[]
    if(cmd==='reset')Object.assign(active,defaults(active.id),{tint:active.tint})
    if(cmd==='tint')active.tint=arg
    if(cmd==='top'){
     items=items.filter(q=>q!==active)
     if(shelf[active.id][2]==='back')items.unshift(active);else items.push(active)
    }
   }
   update(items)
  }
  refresh()
  if(e.detail===0)Array.from(root.querySelectorAll('[data-fit]')).find(q=>q.dataset.fit===b.dataset.fit)?.focus()
 }
}
