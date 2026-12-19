import {paintFur} from './fur.js?v=13'
import {dressArt} from './dress.js?v=13'
// Landmark coordinates on each 600px portrait.
const faces=[
 [[341,174],[418,164],383,293],
 [[278,171],[351,166],320,293],
 [[335,162],[411,161],375,275],
 [[273,162],[348,160],313,276],
 [[335,168],[407,165],374,276],[[266,167],[344,166],306,270],
 [[340,157],[413,155],377,272],[[271,155],[350,151],312,264],
 [[325,175],[392,170],365,282],[[274,185],[351,182],315,290],
 [[335,165],[411,163],374,271],[[273,159],[349,156],315,276],
 [[328,170],[411,161],374,264],[[273,170],[354,162],318,271],
 [[320,162],[411,159],366,280],[[273,159],[349,154],315,271],
 [[348,168],[421,167],386,293],[[283,171],[352,172],321,294],
 [[337,151],[411,149],375,263],[[283,159],[364,154],325,263],
 [[321,174],[397,173],359,289],[[282,170],[364,169],323,284],
 [[284,175],[365,173],324,286],[[260,173],[338,171],301,284],
 [[321,163],[398,161],362,278],[[294,162],[375,161],335,273],
 [[283,165],[363,164],324,279],[[272,163],[348,161],311,275],
 [[315,156],[390,153],353,269],[[293,157],[372,156],333,271],
 [[286,157],[364,156],326,271],[[272,142],[346,142],310,264],
 [[306,157],[385,154],347,269],[[291,155],[369,153],331,267],
 [[279,156],[360,153],321,266],[[274,153],[358,152],317,267],
 [[328,171],[405,169],367,284],[[305,167],[382,165],345,281],
 [[297,167],[372,165],336,278],[[282,168],[359,167],322,280],
 [[310,154],[391,153],353,265],[[303,160],[374,159],340,265],
 [[283,154],[361,153],324,265],[[280,159],[364,158],324,270],
 [[319,156],[396,157],358,271],[[310,159],[391,157],352,273],
 [[300,166],[379,165],341,279],[[287,155],[365,152],326,267],
 [[325,166],[404,164],365,282],[[309,159],[385,157],349,272],
 [[342,174],[414,173],380,287],[[354,174],[425,173],391,287]
]
// Separate nose heights account for flatter faces and longer muzzles.
const noseY=[199,203,205,205,209,206,195,193,212,204,205,198,209,207,171,201,207,213,195,197,
 218,214,215,214,205,207,204,208,201,201,201,191,201,199,194,191,215,211,209,212,204,203,202,202,203,205,209,199,209,203,213,213]
function landmarks(c){
 const [l,r,x,y]=faces[c.coat],k=[1,.93,.86][c.age]||1
 return [[x+(l[0]-x)*k,l[1]],[x+(r[0]-x)*k,r[1]],x,y]
}
const images=new Map()
export function load(src){
 if(images.has(src)){
  const cached=images.get(src)
  images.delete(src);images.set(src,cached);return cached
 }
 const img=new Image()
 img.src=src
 const pending=img.decode().then(()=>img).catch(e=>{
  if(images.get(src)===pending)images.delete(src)
  throw e
 })
 images.set(src,pending)
 if(images.size>10)images.delete(images.keys().next().value)
 return pending
}
export function surface(w=600,h=w){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;return c.getContext('2d')
}
export const eyes=['Natural','#68c7f7','#95d75b','#ffb134','#c19afa']
export const tones=['Original','Cream','Smoky','Cocoa']
export const effects=['none','brightness(1.18) saturate(.55)','grayscale(1) brightness(.84)','sepia(.6) brightness(.78)']
export const bg=c=>c.scene===4?c.photo:'bg'+c.scene+'.webp'
function decorate(c,img){
 const p=surface(),face=landmarks(c),[left,right,x,y]=face
 p.filter=effects[c.tone];p.drawImage(img,0,0);p.filter='none'
 // Local, smooth changes fall off before the eyes, paws and chest.
 if(c.ear||c.tail||c.fur||c.age||c.build){
  const age=[1,.93,.86][c.age]||1
  const mix=([0,.018,.042][c.age]||0)+([0,-.128,.116][c.build]||0)+([0,.14,-.17][c.fur]||0)
  const body=Math.max(-.23,Math.min(.19,mix))
  const src=p.getImageData(0,0,600,600).data,out=p.createImageData(600,600)
  for(let j=0;j<600;j++){
   const torso=j>235&&j<532?Math.sin((j-235)*Math.PI/297)**2*body:0
   for(let i=0;i<600;i++){
   let u=i,v=j,d=i-x
   if(j<137){
    const a=Math.min(1,Math.abs(d)/70)*(1-j/137)
    u-=Math.sign(d)*[0,38,-27,0][c.ear||0]*a
    v-=[0,8,0,57][c.ear||0]*a
   }
   if(j>438&&d< -60){
    const k=Math.min(1,(j-438)/90)
    u=(x-60)+(d+60)/(1+k*[0,-.34,.21,.06][c.tail||0])
    v-=Math.min(1,(-d-60)/150)*k*[0,0,-3,-30][c.tail||0]
   }
   if(j<270&&age!==1){
    const a=Math.min(1,(270-j)/59)
    u=x+(u-x)/(1-(1-age)*a)
    v+=(174-j)*(1-age)*a
   }
   u-=d*torso
   if(u<0||v<0||u>=600||v>=600)continue
   const a=Math.floor(v)*2400+Math.floor(u)*4,b=2400*j+i*4
   const dx=u-Math.floor(u),dy=v-Math.floor(v),right=u>=599?0:4,down=v>=599?0:2400
   for(let t=0;t<4;t++){
    const idx=a+t
    out.data[b+t]=(1-dy)*((1-dx)*src[idx]+dx*src[idx+right])+dy*((1-dx)*src[idx+down]+dx*src[idx+down+right])
   }
  }
  }
  p.putImageData(out,0,0)
 }
 p.save();p.globalCompositeOperation='source-atop'
 if(c.tint){p.globalAlpha=.43;p.fillStyle=c.tint;p.fillRect(0,0,600,600)}
 if(c.pattern){
  p.globalAlpha=.52;p.fillStyle=c.ink;p.filter='blur(2px)'
  p.translate(x,0)
  if(c.pattern===1){
   for(let k=0;k<6;k++)for(let side of [-1,1]){
    p.save();p.scale(side,1);p.translate(0,287+k*32)
    p.fill(new Path2D('M220 -30 Q135 -8 67 0 Q148 9 220 2Z'));p.restore()
   }
  }else if(c.pattern===2){
   for(let j=0;j<6;j++)for(let i=-5;i<=5;i++)if(Math.abs(i)>1){
    p.beginPath();p.ellipse(i*39+10*Math.sin(j*6+i),290+j*37+12*Math.cos(i*4+j),13,8,i*j,0,7);p.fill()
   }
  }else{
   p.beginPath();p.ellipse(0,336,57,89,0,0,7);p.fill()
   p.fillRect(-62,543,172,55)
  }
 }
 p.restore()
 paintFur(p,c,face)
 for(const [a,b] of [left,right]){ const eye=a===left[0]?c.eye:c.right;if(!eye)continue
  p.save()
  p.beginPath();p.ellipse(a,b,14,12,0,0,Math.PI*2);p.clip()
  p.globalCompositeOperation='color';p.fillStyle=eyes[eye];p.fillRect(a-15,b-15,30,30)
  p.globalCompositeOperation='screen';p.globalAlpha=.15;p.fillRect(a-15,b-15,30,30);p.restore()
 }
 if(c.nose){
  p.save();p.translate(x,noseY[c.coat]);p.rotate(Math.atan2(right[1]-left[1],right[0]-left[0]))
  const g=p.createLinearGradient(0,-6,0,7)
  g.addColorStop(0,c.nose===1?'#ffa3a4':'#9e6350')
  g.addColorStop(1,c.nose===1?'#a43f54':'#421a12')
  p.fillStyle=g;p.globalAlpha=.78
  p.fill(new Path2D('M-12 -5 Q0 -8 12 -5 Q8 -3 0 7 Q-7 -2 -12 -5Z'))
  p.restore()
 }
 if(c.pupil)for(const [a,b] of [left,right]){
  p.save();p.translate(a,b)
  if(c.pupil===1){
   // Sample the existing iris for both sides of the narrowed pupil.
   const sample=p.getImageData(Math.round(a+9),Math.round(b+2),1,1).data
   const g=p.createRadialGradient(0,0,1,0,0,11)
   g.addColorStop(0,'rgb('+[...sample].slice(0,3).join(',')+')')
   g.addColorStop(1,'rgba('+[...sample].slice(0,3).join(',')+',0)')
   p.fillStyle=g;p.fillRect(-11,-11,22,22)
  }
  p.fillStyle='#110e10';p.beginPath();p.ellipse(0,0,c.pupil===1?2.8:9.4,10.2,0,0,Math.PI*2);p.fill()
  p.fillStyle='#fdfcfff0';p.beginPath();p.arc(2,-5,2.5,0,Math.PI*2);p.fill()
  p.restore()
 }
 return p.canvas
}
export const coatFile=i=>i===50?'kiki.webp':i===51?'luna.webp':'cat'+i+'.webp'
export async function cutout(c){
 const img=await load(coatFile(c.coat))
 return dressArt(decorate(c,img),c,landmarks(c))
}
let callingAt=-10000,voiceLength=0
if(typeof window!=='undefined'){
 window.addEventListener('catasticsound',({detail})=>{
  callingAt=performance.now()
  voiceLength=['brush','stroke','nap'].includes(detail.event)?0:Math.min(7000,detail.duration*1000)
 })
 window.addEventListener('catasticmute',()=>{voiceLength=0})
}
// Draw each body section around its own pivot. Keep the paws planted.
function puppet(p,art,c,t,gaze,ms){
 const [l,r,x]=landmarks(c), breath=Math.sin(t*1.86)
 const pulse=(period,duration)=>Math.sin(Math.PI*Math.min(1,t%period/duration))**2
 const glasses=c.outfit?.some(a=>a.id===4||a.id===14)
 const hat=c.outfit?.some(a=>[2,5,6,10,11,12,13,15].includes(a.id))
 const twitch=hat?0:pulse(7.7,.38), flick=pulse(5.1,1.45)
 const blink=glasses?0:Math.max(pulse(4.9,.26),pulse(11.3,.31))
 p.save();p.translate(0,584);p.scale(1,1+breath*.005);p.translate(0,-584)
 const cut=x-12, hinge=116
 p.drawImage(art,0,hinge,600,330,0,hinge-.5,600,331)
 p.drawImage(art,cut,0,600-cut,hinge,cut,0,600-cut,hinge)
 p.save();p.translate(cut-64,hinge);p.transform(1,0,.12*twitch,1-.06*twitch,0,0)
 p.drawImage(art,0,0,cut,hinge,64-cut,-hinge,cut,hinge+.45);p.restore()
 const tail=x-62
 p.drawImage(art,tail,446,600-tail,154,tail,446,600-tail,154)
 if(flick<.0001)p.drawImage(art,0,446,tail,154,0,446,tail+.5,154)
 else for(let y=446;y<600;y+=2){
  const w=Math.min(1,(y-446)/90)*.055*flick
  p.drawImage(art,0,y,tail,2,-tail*w,y,tail*(1+w)+.5,2)
 }
 if(ms&&gaze&&!glasses){
  const follow=Math.min(1,Math.max(0,(gaze.until-ms)/450))
  gaze.dx+=(gaze.x*follow-gaze.dx)*.24;gaze.dy+=(gaze.y*follow-gaze.dy)*.24
  if(blink<=.01&&Math.abs(gaze.dx)+Math.abs(gaze.dy)>.1)for(const [a,b] of [l,r]){
   p.save();p.beginPath();p.ellipse(a,b,13,11,0,0,Math.PI*2);p.clip()
   p.drawImage(art,a-17,b-15,34,30,a-17+gaze.dx,b-15+gaze.dy,34,30);p.restore()
  }
 }
 if(ms&&voiceLength&&ms>=callingAt&&ms<callingAt+voiceLength){
  const phase=(ms-callingAt)/voiceLength
  const open=Math.sin(Math.PI*phase)*(.8+.18*Math.sin((ms-callingAt)/67))
  p.save();p.translate(x,noseY[c.coat]+16);p.rotate(Math.atan2(r[1]-l[1],r[0]-l[0]))
  p.fillStyle='#381d22';p.beginPath();p.ellipse(0,4*open,10,8*open,0,0,Math.PI*2);p.fill()
  p.fillStyle='#dc8b90';p.beginPath();p.ellipse(0,8*open,6,2.7*open,0,0,Math.PI*2);p.fill();p.restore()
 }
 if(blink>.01)for(const [a,b] of [l,r]){
  p.save();p.beginPath();p.ellipse(a,b,20,17,0,0,7);p.clip()
  const h=16*(1-.98*blink)
  p.drawImage(art,a-21,b-28,42,12,a-21,b-28,42,28-h)
  p.drawImage(art,a-21,b+16,42,12,a-21,b+h,42,28-h)
  p.drawImage(art,a-21,b-16,42,32,a-21,b-h,42,2*h)
  p.restore()
 }
 p.restore()
}
export async function portrait(canvas,c,animate=false){
 const [art,scene]=await Promise.all([cutout(c),c.scene===4?decodePhoto(c.photo):load(bg(c))])
 const p=canvas.getContext('2d');canvas.furLayer=c.still?art:null
 const gaze={x:0,y:0,dx:0,dy:0,until:0}
 if(animate&&canvas.addEventListener){
  const look=e=>{
   const rect=canvas.getBoundingClientRect()
   gaze.x=Math.max(-3,Math.min(3,(e.clientX-rect.left-rect.width*.55)*8/rect.width))
   gaze.y=Math.max(-2,Math.min(2,(e.clientY-rect.top-rect.height*.29)*6/rect.height))
   gaze.until=performance.now()+1600
  }
  canvas.addEventListener('pointermove',look);canvas.addEventListener('pointerdown',look)
 }
 const base=surface(900),g=base.createRadialGradient(0,0,0,0,0,1)
 base.drawImage(scene,0,0,900,900)
 g.addColorStop(0,'#230d00ad');g.addColorStop(1,'#230d0000')
 base.save();base.translate(450,826);base.scale(325,51);base.fillStyle=g;base.fillRect(-1,-1,2,2);base.restore()
 let last=-100
 function frame(ms){
  if(ms-last>=40){
   last=ms;p.drawImage(base.canvas,0,0,canvas.width,canvas.height)
   p.save();p.scale(canvas.width/900,canvas.height/900)
   p.translate(c.coat<50&&c.coat%2?96:22,37);p.scale(1.35,1.35)
   if(c.still)p.drawImage(art,0,0);else puppet(p,art,c,ms?ms/1000+2:2,gaze,ms);p.restore()
  }
  if(animate&&(!ms||canvas.isConnected))requestAnimationFrame(frame)
 }
 frame(0)
}
async function decodePhoto(src){const i=new Image();i.src=src;await i.decode();return i}

export function paintGeometry(c){
 return {x:faces[c.coat][2],offset:c.coat<50&&c.coat%2?96:22}
}
