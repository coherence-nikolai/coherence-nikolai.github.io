// All paint coordinates are relative to the centre of the face on the
// 600px kitten layer, before the pose is animated or scaled for display.
export const areas=['Head','Muzzle','Chin','Chest','Belly','Back & sides','Left ear','Right ear','Left paw','Right paw','Left sock','Right sock','Tail','Tail tip','Left ear tip','Right ear tip','Left side','Right side','Forehead','Left inner ear','Right inner ear','Left leg','Right leg','Nose','Left toes','Right toes','Whole coat']
export const markings=['Tiger stripes','Leopard spots','Tuxedo','Calico patches','Face mask','Forehead patch','Birman points','Heart','Head stripes','Tail rings','Bengal rosettes','Tortoiseshell','Siamese points','Star','Moon','Flower','Butterfly','Freckles']
const split=[411,337,391,324,401,339,401,337,400,330,399,331,390,334,383,334,397,333,413,337]
const tip=[146,75,150,81,145,71,118,61,119,62,141,59,150,69,65,57,114,46,109,66]
function shape(p,key,c,face){
 const [l,r,x]=face,ey=(l[1]+r[1])/2,feet=(split[c.coat]??x+13)-x
 const end=((tip[c.coat]??x-236)-x+60)*(1+[0,-.34,.21,.06][c.tail||0])-60
 const oval=(a,b,w,h,rot=0)=>{p.beginPath();p.ellipse(a,b,w,h,rot,0,7);p.fill()}
 const path=s=>p.fill(new Path2D(s))
 function part(n){
  switch(n){
   case 'Whole coat':p.fillRect(-600,0,1200,600);break
   case 'Forehead':oval(0,ey-66,69,37);break
   case 'Nose':
    p.save();p.translate(0,ey+(c.coat===14?9:39));path('M-14 -3 Q-12 -9 0 -6 Q12 -9 14 -3 Q0 16 -14 -3Z');p.restore();break
   case 'Left inner ear':case 'Right inner ear':
    p.save();p.scale(n==='Left inner ear'?-1:1,1);p.translate([0,19,-11,0][c.ear||0],[0,6,0,33][c.ear||0]);path('M55 77 Q85 24 106 29 L101 100Z');p.restore();break
   case 'Left leg':case 'Right leg':oval(feet+(n==='Left leg'?-37:37),454,36,103);break
   case 'Left toes':case 'Right toes':
    for(const d of [-22,0,22])oval(feet+(n==='Left toes'?-37:37)+d,574,9,10)
    break
   case 'Head':oval(0,ey-6,165,118);break
   case 'Muzzle':oval(-19,ey+48,29,20);oval(19,ey+48,29,20);break
   case 'Chin':oval(0,ey+73,36,16);break
   case 'Chest':path('M-80 252 Q0 284 80 252 Q90 333 0 405 Q-90 333 -80 252');break
   case 'Belly':oval(-41,409,64,66);break
   case 'Back & sides':part('Left side');part('Right side');break
   case 'Tail':case 'Tail tip':
    p.save();p.translate(end,c.tail===3?-25:0);p.scale((feet-73-end)/180,1)
    if(n==='Tail tip')oval(144,557,42,45)
    else path('M-20 445 Q30 459 69 500 Q183 505 180 557 L180 640 H-20Z')
    p.restore();break
   case 'Tiger stripes':
    part('Head stripes');part('Tail rings')
    for(let j=0;j<6;j++)for(const k of [-1,1]){
     p.save();p.scale(k,1);p.translate(0,290+j*34)
     path('M230 -39 Q131 -8 43 6 Q112 10 230 -6 Z');p.restore()
    }break
   case 'Head stripes':
    for(const k of [-1,1]){
     p.save();p.scale(k,1);p.translate(0,ey)
     path('M4 -115 L12 -26 Q22 -73 29 -111Z M37 -106 Q45 -62 37 -42 Q62 -67 61 -104Z M155 -23 L69 12 L158 -2 Z M155 12 L68 27 L149 36Z')
     p.restore()
    }break
   case 'Tail rings':
    p.save();p.translate(end,c.tail===3?-25:0)
    for(let a=20;a<feet-90-end;a+=39){p.save();p.translate(a,552);p.rotate(.24);oval(0,0,9,46);p.restore()}p.restore();break
   case 'Leopard spots':
    for(let j=0;j<6;j++)for(let i=-5;i<=4;i++)if(Math.abs(i)>0){
     const u=i*43+13*Math.sin(i+j*2),v=295+j*34+10*Math.cos(i*3+j)
     p.beginPath();p.ellipse(u,v,12,8,i*j,.4,5.6);p.lineWidth=6;p.stroke()
    }break
   case 'Bengal rosettes':
    for(let j=0;j<5;j++)for(let i=-4;i<4;i++){
     const a=i*49+(j%2)*20,b=303+j*43+6*Math.sin(i+j)
     p.beginPath();p.ellipse(a,b,16,12,i*j,1.1,6.1);p.lineWidth=7;p.stroke()
     oval(a-6,b+3,4,5)
    }break
   case 'Tortoiseshell':
    for(let j=0;j<66;j++){
     const a=165*Math.sin(j*97),b=69+468*((j*37)%67)/67
     oval(a,b,10+13*(1+Math.sin(j)),11+7*(1+Math.cos(j)),j)
    }break
   case 'Siamese points':part('Birman points');part('Left sock');part('Right sock');break
   case 'Freckles':
    for(const k of [-1,1])for(const [a,b] of [[19,42],[25,53],[33,43],[39,54]])oval(k*a,ey+b,3,3)
    break
   case 'Star':case 'Moon':case 'Flower':case 'Butterfly':stamp(p,n,0,327,94);break
   case 'Tuxedo':part('Muzzle');part('Chin');part('Chest');part('Left paw');part('Right paw')
    path('M0 143 L-19 201 H19Z M-17 229 L-41 281 H41 L17 229Z');break
   case 'Calico patches':
    oval(-87,114,57,78,.6);oval(102,192,50,59);oval(-136,340,69,110,.45)
    oval(87,428,54,82,-.6);oval(-29,290,43,54);part('Tail tip');break
   case 'Face mask':oval(0,ey+18,82,63);break
   case 'Forehead patch':oval(0,ey-75,37,45);break
   case 'Birman points':part('Left ear');part('Right ear');part('Face mask');part('Tail')
    oval(feet-37,466,34,72);oval(feet+37,466,34,72);break
   case 'Heart':path('M0 369 C-102 293 -25 267 0 310 C25 267 102 293 0 369');break
   default:{
    const sign=n.startsWith('Left')?-1:1
    if(n.includes('ear')){
     p.save();p.scale(sign,1);p.translate(0,[0,7,0,37][c.ear||0])
     if(n.endsWith('tip'))path('M55 -45 L175 -45 L175 70 L76 54Z')
     else path('M12 -50 H195 V145 L94 113 L43 81Z')
     p.restore()
    }else if(n.endsWith('side')){
     p.save();p.scale(sign,1);path('M65 254 Q96 374 68 481 L260 503 V249Z');p.restore()
    }else{
     const d=n.endsWith('sock')?456:543
     p.fillRect(feet+(sign<0?-72:0),d,72,606-d)
    }
   }
  }
 }
 part(key)
}
export const brushes=['Round','Pencil','Airbrush','Fur','Glitter','Heart','Star','Moon','Flower','Butterfly']
export const finishes=['Solid','Gradient','Rainbow','Pearl']
const allowedKeys=new Set([...areas,...markings])
const validHex=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x)
function bound(n,a,b,v){return Number.isFinite(n)?Math.min(b,Math.max(a,n)):v}
// Reject unknown record types, non-numeric points and impractically large imports.
export function safePaint(ops){
 if(!Array.isArray(ops))return []
 const result=[]
 let budget=180000
 for(const o of ops.slice(0,1024)){
  if(!o||!validHex(o.color))continue
  const rec={color:o.color,power:bound(o.power,0,100,82),mirror:o.mirror===true,hidden:o.hidden===true}
  if(finishes.includes(o.finish))rec.finish=o.finish
  if(validHex(o.end))rec.end=o.end
  if(Array.isArray(o.points)){
   const len=o.points.length
   if(len<2||len%2||len>budget||!o.points.every(n=>Number.isFinite(n)&&Math.abs(n)<=3000))continue
   budget-=len
   Object.assign(rec,{points:o.points.slice(),size:bound(o.size,1,120,24),soft:bound(o.soft,0,100,0),erase:o.erase===true,brush:brushes.includes(o.brush)?o.brush:'Round'})
  }else if(allowedKeys.has(o.key))rec.key=o.key
  else continue
  result.push(rec)
 }
 return result
}
function stamp(p,name,a,b,d){
 p.save();p.translate(a,b);p.scale(d/100,d/100)
 if(name==='Heart')p.fill(new Path2D('M0 46 C-95 -18 -27 -66 0 -26 C27 -66 95 -18 0 46'))
 if(name==='Moon')p.fill(new Path2D('M10 -46 A47 47 0 1 0 41 24 A40 40 0 0 1 10 -46'))
 if(name==='Star')p.fill(new Path2D('M0 -50 L13 -16 48 -16 21 7 30 43 0 22 -30 43 -21 7 -48 -16 -13 -16Z'))
 if(name==='Flower'){
  for(let i=0;i<6;i++){p.rotate(Math.PI/3);p.beginPath();p.ellipse(0,-27,14,21,0,0,7);p.fill()}
  p.beginPath();p.arc(0,0,9,0,7);p.fill()
 }
 if(name==='Butterfly')for(let i=0;i<2;i++){
  p.scale(-1,1);p.fill(new Path2D('M2 0 C58 -98 59 3 29 0 C69 24 11 71 2 0'))
 }
 p.restore()
}
function ink(p,op,pts){
 if(op.erase||!op.finish||op.finish==='Solid')return op.color
 const g=pts?p.createLinearGradient(pts[0],pts[1],pts.at(-2)+.01,pts.at(-1)):p.createLinearGradient(-135,70,130,512)
 const colours=op.finish==='Rainbow'?['#ff5275','#ffaf38','#ffe56b','#2fd499','#338bee','#aa5bef','#ff5275']:op.finish==='Pearl'?[op.color,'#fff4ef','#77dada','#f2bbff',op.color]:[op.color,op.end||'#fff6d0']
 colours.forEach((v,i)=>g.addColorStop(i/(colours.length-1),v))
 return g
}
export function renderStroke(m,op,x){
 const type=op.erase?'Round':op.brush||'Round',s=op.size
 m.resetTransform();m.lineWidth=type==='Pencil'?Math.max(1,s*.17):s
 m.lineCap=m.lineJoin='round'
 for(const side of op.mirror?[1,-1]:[1]){
  const pts=op.points.map((n,i)=>i%2?n:x+n*side)
  m.strokeStyle=m.fillStyle=ink(m,op,pts)
  const line=(dx=0,dy=0)=>{
   m.beginPath();m.moveTo(pts[0]+dx,pts[1]+dy)
   for(let i=2;i<pts.length;i+=2)m.lineTo(pts[i]+dx,pts[i+1]+dy)
   if(pts.length===2)m.lineTo(pts[0]+dx+.1,pts[1]+dy)
   m.stroke()
  }
  m.save()
  if(type==='Round'||type==='Airbrush'||type==='Pencil'){
   const radius=type==='Airbrush'?1:(op.soft||0)/100
   if(!radius||type==='Pencil')line()
   else{
    const alpha=m.globalAlpha
    for(let j=0;j<8;j++){
     m.lineWidth=s*(1-radius*j/9);m.globalAlpha=alpha*(.07+j*.031);line()
    }
   }
  }else if(type==='Fur'){
   m.globalAlpha*=.62;m.lineWidth=Math.max(1,s/12)
   for(let i=0;i<12;i++)line((i-5.5)*s/13,Math.sin(71*i)*s/3)
  }else{
   let prevX,prevY,seed=349,deposits=0
   const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let i=0;i<pts.length&&deposits<350;i+=2){
    const a=pts[i],b=pts[i+1]
    if(i&&Math.hypot(a-prevX,b-prevY)<s*(type==='Glitter'?.22:1.14))continue
    prevX=a;prevY=b;deposits++
    if(type==='Glitter'){
     m.save()
     for(let j=0;j<8;j++){
      if(j===5)m.fillStyle='#fff9ce'
      stamp(m,'Star',a+(rand()-.5)*s,b+(rand()-.5)*s,Math.max(2,s*rand()*.34))
     }
     m.restore()
    }else stamp(m,type,a,b,s)
   }
  }
  m.restore()
 }
}
export function paintFur(ctx,c,face){
 if(!c.paint?.length)return
 const mask=document.createElement('canvas');mask.width=mask.height=600
 const m=mask.getContext('2d'),[left,right,x]=face
 m.translate(x,0);m.lineCap=m.lineJoin='round'
 for(const op of c.paint){
  if(op.hidden)continue
  m.save();m.globalAlpha=op.power/100;m.fillStyle=m.strokeStyle=ink(m,op)
  if(op.erase)m.globalCompositeOperation='destination-out'
  if(op.points){
   renderStroke(m,op,x)
  }else{
   if('filter' in m)m.filter='blur(2px)'
   shape(m,op.key,c,face)
   if(op.mirror&&/^(Left|Right) /.test(op.key))shape(m,op.key.replace(/^(Left|Right)/,s=>s==='Left'?'Right':'Left'),c,face)
  }
  m.restore()
 }
 // Protect the irises and keep the original fur's luminance variation.
 m.resetTransform();m.globalCompositeOperation='destination-out';m.fillStyle='#000'
 for(const [a,b] of [left,right]){m.beginPath();m.ellipse(a,b,18,14,0,0,7);m.fill()}
 const layer=m.getImageData(0,0,600,600).data,base=ctx.getImageData(0,0,600,600),d=base.data
 for(let i=0;i<d.length;i+=4){
  if(!layer[i+3]||!d[i+3])continue
  const a=layer[i+3]/255,l=(.28*d[i]+.57*d[i+1]+.15*d[i+2])/255
  for(let j=i;j<i+3;j++){
   const dye=layer[j]*(.34+.86*l)+50*l*l
   d[j]+=a*(dye-d[j])
  }
 }
 ctx.putImageData(base,0,0)
}
