// All paint coordinates are relative to the centre of the face on the
// 600px kitten layer, before the pose is animated or scaled for display.
export const areas=['Head','Muzzle','Chin','Chest','Belly','Back & sides','Left ear','Right ear','Left paw','Right paw','Left sock','Right sock','Tail','Tail tip','Left ear tip','Right ear tip','Left side','Right side']
export const markings=['Tiger stripes','Leopard spots','Tuxedo','Calico patches','Face mask','Forehead patch','Birman points','Heart','Head stripes','Tail rings']
const split=[411,337,391,324,401,339,401,337,400,330,399,331,390,334,383,334,397,333,413,337]
const tip=[146,75,150,81,145,71,118,61,119,62,141,59,150,69,65,57,114,46,109,66]
function shape(p,key,c,face){
 const [l,r,x]=face,ey=(l[1]+r[1])/2,feet=split[c.coat]-x
 const end=(tip[c.coat]-x+60)*(1+[0,-.34,.21,.06][c.tail])-60
 const oval=(a,b,w,h,rot=0)=>{p.beginPath();p.ellipse(a,b,w,h,rot,0,7);p.fill()}
 const path=s=>p.fill(new Path2D(s))
 function part(n){
  switch(n){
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
     p.save();p.scale(sign,1);p.translate(0,[0,7,0,37][c.ear])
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
export function paintFur(ctx,c,face){
 if(!c.paint?.length)return
 const mask=document.createElement('canvas');mask.width=mask.height=600
 const m=mask.getContext('2d'),[left,right,x]=face
 m.translate(x,0);m.lineCap=m.lineJoin='round'
 for(const op of c.paint){
  m.save();m.globalAlpha=op.power/100;m.fillStyle=m.strokeStyle=op.color
  if(op.erase)m.globalCompositeOperation='destination-out'
  if(op.points){
   m.resetTransform();m.lineWidth=op.size
   for(const side of op.mirror?[1,-1]:[1]){
    const pts=op.points
    m.beginPath();m.moveTo(x+pts[0]*side,pts[1])
    for(let i=2;i<pts.length;i+=2)m.lineTo(x+pts[i]*side,pts[i+1])
    if(pts.length===2)m.lineTo(x+pts[0]*side+.1,pts[1])
    m.stroke()
   }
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
