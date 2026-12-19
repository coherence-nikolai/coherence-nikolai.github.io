import {paintFur} from './fur.js?v=10'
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
 [[337,151],[411,149],375,263],[[283,159],[364,154],325,263]
]
const images=new Map()
export function load(src){
 if(!images.has(src)){
  const img=new Image()
  img.src=src
  images.set(src,img.decode().then(()=>img))
 }
 return images.get(src)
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
 const p=surface(),[left,right,x,y]=faces[c.coat]
 p.filter=effects[c.tone];p.drawImage(img,0,0);p.filter='none'
 // Local, smooth changes fall off before the eyes, paws and chest.
 if(c.ear||c.tail||c.fur){
  const src=p.getImageData(0,0,600,600).data,out=p.createImageData(600,600)
  for(let j=0;j<600;j++)for(let i=0;i<600;i++){
   let u=i,v=j,d=i-x
   if(j<137){
    const a=Math.min(1,Math.abs(d)/70)*(1-j/137)
    u-=Math.sign(d)*[0,38,-27,0][c.ear]*a
    v-=[0,8,0,57][c.ear]*a
   }
   if(j>438&&d< -60){
    const k=Math.min(1,(j-438)/90)
    u=(x-60)+(d+60)/(1+k*[0,-.34,.21,.06][c.tail])
    v-=Math.min(1,(-d-60)/150)*k*[0,0,-3,-30][c.tail]
   }
   if(j>208&&j<495)u-=d*Math.sin((j-208)*Math.PI/287)**2*[0,.14,-.17][c.fur]
   if(u<0||v<0||u>=600||v>=600)continue
   const a=Math.floor(v)*2400+Math.floor(u)*4,b=2400*j+i*4
   for(let t=0;t<4;t++)out.data[b+t]=src[a+t]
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
 paintFur(p,c,faces[c.coat])
 for(const [a,b] of [left,right]){ const eye=a===left[0]?c.eye:c.right;if(!eye)continue
  p.save()
  p.beginPath();p.ellipse(a,b,14,12,0,0,Math.PI*2);p.clip()
  p.globalCompositeOperation='color';p.fillStyle=eyes[eye];p.fillRect(a-15,b-15,30,30)
  p.globalCompositeOperation='screen';p.globalAlpha=.15;p.fillRect(a-15,b-15,30,30);p.restore()
 }
 if(c.extra){
  p.save();p.translate(x,y);p.rotate((right[1]-left[1])/76)
  p.shadowColor='#351909aa';p.shadowBlur=6;p.shadowOffsetY=4
  const grad=p.createLinearGradient(0,-23,0,24)
  const colours=[null,['#ffad99','#e33833','#802929'],['#b7f4de','#20987d','#124036'],['#fff9a1','#ffc144','#965415']][c.extra]
  colours.forEach((v,i)=>grad.addColorStop(i/2,v))
  p.fillStyle=grad
  if(c.extra===3){
   p.strokeStyle='#8f3d26';p.lineWidth=8;p.beginPath();p.moveTo(-70,-20);p.quadraticCurveTo(0,13,70,-20);p.stroke()
   p.beginPath();p.arc(0,12,18,0,7);p.fill();p.shadowBlur=0;p.fillStyle='#673414';p.beginPath();p.arc(0,17,4,0,7);p.fill()
  }else{
   for(let i=0;i<2;i++){p.scale(-1,1);p.fill(new Path2D('M0 0 Q57 -44 53 -15 L50 18 Q48 36 0 5Z'))}
   p.beginPath();p.roundRect(-12,-14,24,29,7);p.fill()
  }
  p.restore()
 }
 return p.canvas
}
// Draw each body section around its own pivot. Keep the paws planted.
function puppet(p,art,c,t){
 const [l,r,x]=faces[c.coat], breath=Math.sin(t*1.86)
 const pulse=(period,duration)=>Math.sin(Math.PI*Math.min(1,t%period/duration))**2
 const twitch=pulse(7.7,.38), flick=pulse(5.1,1.45)
 const blink=Math.max(pulse(4.9,.26),pulse(11.3,.31))
 p.save();p.translate(0,584);p.scale(1,1+breath*.005);p.translate(0,-584)
 const cut=x-12, hinge=116
 p.drawImage(art,0,hinge,600,330,0,hinge-.5,600,331)
 p.drawImage(art,cut,0,600-cut,hinge,cut,0,600-cut,hinge)
 p.save();p.translate(cut-64,hinge);p.transform(1,0,.12*twitch,1-.06*twitch,0,0)
 p.drawImage(art,0,0,cut,hinge,64-cut,-hinge,cut,hinge+.45);p.restore()
 const tail=x-62
 p.drawImage(art,tail,446,600-tail,154,tail,446,600-tail,154)
 for(let y=446;y<600;y+=2){
  const w=Math.min(1,(y-446)/90)*.055*flick
  p.drawImage(art,0,y,tail,2,-tail*w,y,tail*(1+w)+.5,2)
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
 const [cat,scene]=await Promise.all([load('cat'+c.coat+'.webp'),c.scene===4?decodePhoto(c.photo):load(bg(c))])
 const art=decorate(c,cat),p=canvas.getContext('2d');canvas.furLayer=art
 const base=surface(900),g=base.createRadialGradient(0,0,0,0,0,1)
 base.drawImage(scene,0,0,900,900)
 g.addColorStop(0,'#230d00ad');g.addColorStop(1,'#230d0000')
 base.save();base.translate(450,826);base.scale(325,51);base.fillStyle=g;base.fillRect(-1,-1,2,2);base.restore()
 let last=-100
 function frame(ms){
  if(ms-last>=40){
   last=ms;p.drawImage(base.canvas,0,0,canvas.width,canvas.height)
   p.save();p.scale(canvas.width/900,canvas.height/900)
   p.translate(c.coat%2?96:22,37);p.scale(1.35,1.35)
   if(c.still)p.drawImage(art,0,0);else puppet(p,art,c,ms?ms/1000+2:2);p.restore()
  }
  if(animate&&(!ms||canvas.isConnected))requestAnimationFrame(frame)
 }
 frame(0)
}
async function decodePhoto(src){const i=new Image();i.src=src;await i.decode();return i}

export function paintGeometry(c){
 return {x:faces[c.coat][2],offset:c.coat%2?96:22}
}
