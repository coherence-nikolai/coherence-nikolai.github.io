/* The approved painting stays whole. Only its atmosphere is brought to life. */
const canvas = document.querySelector('[data-sunrise-scene]');
const scene = document.querySelector('.house-horizon-art');
const house = document.querySelector('.house-landing');
const context = canvas?.getContext('2d', {alpha:true});

if (context && scene && house) {
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
  let width = 0, height = 0, elapsed = 0, frame = 0, lastTime = 0, lastPaint = 0;
  let visible = false, ready = false, leaving = false;
  let readingBox = null;
  const invitation = document.querySelector('.house-landing-invitation');
  let pointer = {x:0, y:0}, target = {x:0, y:0};
  // Fixed seeds make the scene calm and repeatable, rather than random every frame.
  const motes = Array.from({length:12}, (_, i) => ({
    x:.53 + ((i * 37) % 29) / 100,
    y:.15 + ((i * 13) % 30) / 100,
    phase:i * 2.39, speed:.012 + (i % 5) * .003
  }));
  // Two open stretches of the actual river, kept clear of the painted bridges.
  const river = new Path2D();
  for (const points of [
    [[.657,.522],[.717,.511],[.733,.527],[.712,.548],[.659,.551],[.639,.541]],
    [[.588,.581],[.650,.581],[.649,.593],[.617,.607],[.603,.629],[.553,.638],[.547,.616],[.563,.593]]
  ]) {
    river.moveTo(...points[0]);
    points.slice(1).forEach(point => river.lineTo(...point));
    river.closePath();
  }

  function moving() { return ready && visible && !document.hidden && !leaving && house.dataset.motion === 'running'; }
  function glow(x, y, radius, alpha, color='255,224,159') {
    const gradient = context.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0,`rgba(${color},${alpha})`);
    gradient.addColorStop(1,`rgba(${color},0)`);
    context.fillStyle=gradient;
    context.fillRect(x-radius,y-radius,radius*2,radius*2);
  }
  function sunlight(toX, toY, spread, strength) {
    const sunX=.8335*width, sunY=.3335*height;
    const dx=toX*width-sunX, dy=toY*height-sunY;
    const length=Math.hypot(dx,dy);
    context.save();
    context.translate(sunX,sunY);context.rotate(Math.atan2(dy,dx));
    // Nested, feathered ribbons carry the same source of light into the scene.
    // Their destinations stay fixed to the face and the viewer's terrace.
    for(let i=0;i<7;i++) {
      const edge=spread*height*(1-i*.115);
      const gradient=context.createLinearGradient(0,0,length,0);
      gradient.addColorStop(0,`rgba(255,248,199,${strength*.52})`);
      gradient.addColorStop(.55,`rgba(255,222,145,${strength*.32})`);
      gradient.addColorStop(.87,`rgba(255,216,134,${strength*.25})`);
      gradient.addColorStop(1,'rgba(255,216,134,0)');
      context.fillStyle=gradient;
      context.beginPath();context.moveTo(0,-1.5);
      context.lineTo(length,-edge);context.quadraticCurveTo(length+edge*.3,0,length,edge);
      context.lineTo(0,1.5);context.closePath();context.fill();
    }
    context.restore();
  }
  function updateReadingBox() {
    readingBox=null;
    if (!invitation || house.dataset.copyLayout!=='overlay') return;
    const bounds=scene.getBoundingClientRect(), copy=invitation.getBoundingClientRect();
    if (copy.bottom<=bounds.top || copy.top>=bounds.bottom) return;
    readingBox={x:copy.left-bounds.left-12,y:copy.top-bounds.top-12,width:copy.width+24,height:copy.height+24};
  }
  function paint() {
    context.clearRect(0,0,width,height);
    context.save();
    const warmth=(Math.sin(elapsed*Math.PI/8)+1)/2;
    sunlight(.209,.134,.027,.085+warmth*.038);
    sunlight(.435,.88,.075,.055+warmth*.03);
    // A warm graze over the face and shoulder, then an open pool at our feet.
    glow(.218*width,.142*height,width*.047,.075+warmth*.035,'255,213,132');
    glow(.435*width,.83*height,width*.16,.07+warmth*.035,'255,213,132');
    // Pointer depth affects only ambient sky texture; the sun and ray targets stay
    // registered to the painting. Touch receives the same complete composition.
    context.translate(pointer.x,pointer.y);
    // Broad sunlight passing through the upper sky; no moving painted cloud edges.
    for (let i=0;i<3;i++) {
      const x=(.58 + i*.13 + Math.sin(elapsed*.11+i)*.035)*width;
      const y=(.20 + Math.cos(elapsed*.08+i)*.025)*height;
      glow(x,y,width*.16,.055 + (Math.sin(elapsed*.35+i)+1)*.028);
    }
    for (const mote of motes) {
      const life=(elapsed*mote.speed + mote.phase)%1;
      const fade=Math.sin(life*Math.PI);
      const x=(mote.x + Math.sin(elapsed*.15+mote.phase)*.007)*width;
      const y=(mote.y-life*.055)*height;
      const radius=Math.max(.7,Math.min(1.6,width*.0009));
      glow(x,y,radius*4,fade*.2);
      context.fillStyle=`rgba(255,244,205,${fade*.7})`;
      context.beginPath();context.arc(x,y,radius,0,Math.PI*2);context.fill();
    }
    context.restore();
    // Reflections stay registered to the water, independent of pointer depth.
    context.save();
    context.scale(width,height);
    context.clip(river);
    for (let i=0;i<38;i++) {
      const drift=(elapsed*.012 + i*.037)%1;
      const x=.545 + ((i*29)%19)/1000 + drift*.185;
      const y=.515 + ((i*17)%123)/1000;
      const length=.003 + (i%5)*.002;
      const alpha=.14 + Math.pow((Math.sin(elapsed*1.3+i*2.17)+1)/2,3)*.58;
      context.strokeStyle=`rgba(255,234,169,${alpha})`;
      context.lineWidth=Math.max(.8,height*.001)/height;
      context.beginPath();context.moveTo(x,y);context.lineTo(x+length,y);context.stroke();
    }
    context.restore();
    // The copy stays on a quiet surface, even where it overlaps the painting.
    // The opaque center excludes light; the shadow feathers its outer boundary.
    if (readingBox) {
      context.save();
      context.globalCompositeOperation='destination-out';
      context.fillStyle='#000';context.shadowColor='#000';context.shadowBlur=24;
      context.fillRect(readingBox.x,readingBox.y,readingBox.width,readingBox.height);
      context.restore();
    }
  }
  function tick(now) {
    frame=0;
    if (!moving()) return;
    const delta=lastTime ? Math.min(100,now-lastTime) : 0;
    lastTime=now;elapsed+=delta/1000;
    // 30fps atmosphere avoids a full-resolution, full-rate rendering loop.
    if (now-lastPaint>=32) {
      const smoothing = 1 - Math.exp(-Math.max(1, now-lastPaint)/250);
      pointer.x+=(target.x-pointer.x)*smoothing;pointer.y+=(target.y-pointer.y)*smoothing;
      paint();lastPaint=now;
    }
    frame=requestAnimationFrame(tick);
  }
  function sync() {
    if (frame) cancelAnimationFrame(frame);
    frame=0;lastTime=0;
    if (house.dataset.motion==='reduced') {
      pointer={x:0,y:0};target={x:0,y:0};
      paint();
    }
    scene.dataset.sceneVisible = String(visible);
    canvas.dataset.sceneState = !ready ? 'waiting' : moving() ? 'running' : house.dataset.motion === 'reduced' ? 'reduced' : !visible ? 'offscreen' : 'still';
    if (moving()) frame=requestAnimationFrame(tick);
  }
  function resize() {
    const bounds=scene.getBoundingClientRect();width=bounds.width;height=bounds.height;
    if (!width||!height) return;
    const ratio=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1600000/(width*height)));
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    context.setTransform(ratio,0,0,ratio,0,0);updateReadingBox();paint();
  }
  new ResizeObserver(resize).observe(scene);
  if (invitation) new ResizeObserver(()=>{updateReadingBox();paint();}).observe(invitation);
  new MutationObserver(()=>{updateReadingBox();paint();}).observe(house,{attributes:true,attributeFilter:['data-copy-layout']});
  new IntersectionObserver(entries => {visible=entries[0].isIntersecting;sync();}).observe(scene);
  scene.addEventListener('pointermove',event => {
    if (!moving()||!finePointer.matches) return;
    const bounds=scene.getBoundingClientRect();
    target={x:((event.clientX-bounds.left)/bounds.width-.5)*6,y:((event.clientY-bounds.top)/bounds.height-.5)*4};
  },{passive:true});
  scene.addEventListener('pointerleave',()=>{target={x:0,y:0};},{passive:true});
  finePointer.addEventListener('change',()=>{target={x:0,y:0};});
  document.addEventListener('house:motionchange',sync);
  document.addEventListener('visibilitychange',sync);
  addEventListener('pagehide',()=>{leaving=true;sync();});
  addEventListener('pageshow',()=>{leaving=false;sync();});
  const image = scene.querySelector('img');
  const showAtmosphere = () => {
    ready=true;
    scene.dataset.atmosphereReady='true';
    sync();
  };
  // The painting, copy and routes remain complete while this optional layer decodes.
  if (image) image.decode().then(showAtmosphere,showAtmosphere);
  else showAtmosphere();
  resize();sync();
}
