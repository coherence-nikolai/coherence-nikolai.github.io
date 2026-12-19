(() => {
  const canvas = document.querySelector('.gold canvas');
  const ctx = canvas.getContext('2d');
  const toggle = document.querySelector('#motion');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reduce.matches, visible = false, frame, last = 0, phase = 0;
  let w,h,light;
  const hill = x => Math.exp(-x*x);
  function draw() {
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle=light;
    ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='lighter';
    for (let band=0;band<3;band++) {
      for(let i=0;i<=38;i++){
        const t=i/38;
        const a=.31+.31*Math.cos(t*3.14);
        ctx.strokeStyle=band===0?'rgba(255,161,55,'+(.4+a*.65)+')':'rgba(227,122,33,'+(.19+a*.59)+')';
        ctx.lineWidth=i===0?1.45:.86;
        ctx.beginPath();
        for(let j=0;j<=220;j++) {
          const x=j/220;
          const u=x+.024*Math.sin(phase+band+3*x);
          const drift=.033*Math.cos(phase+u*6+t*2+band);
          const y=band===0 ?
            .56+.28*t+.08*Math.sin(10*u+3*t)-(.61-.25*t)*hill((u-.94+.14*t)*5.2) :
            band===1 ? .61+.18*t+.105*Math.cos(12*u-3*t)-.23*hill((u-.64-.12*t)*6) :
            .66+.18*t+.11*Math.sin(8*u+4*t)-.23*hill((u-.36-.14*t)*6);
          ctx.lineTo(x*w,(.135+.83*(y+drift))*h);
        }
        ctx.stroke();
      }
    }
    ctx.globalCompositeOperation='source-over';
  }
  function resize(){
    const d=Math.min(devicePixelRatio,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    canvas.width=w*d;canvas.height=h*d;
    ctx.setTransform(d,0,0,d,0,0);
    light=ctx.createRadialGradient(.82*w,.46*h,0,.82*w,.46*h,h*.43);
    light.addColorStop(0,'#ff8b1538');light.addColorStop(1,'#ff8b1500');
    draw();
  }
  function tick(now){
    if(now-last>=50){
      phase+=Math.min(100,now-last)*.00043;
      last=now;
      draw();
    }
    frame=requestAnimationFrame(tick);
  }
  function sync(){
    cancelAnimationFrame(frame);
    toggle.textContent=playing?'Pause waves':'Play waves';
    if(visible && playing && !document.hidden)frame=requestAnimationFrame(tick);
  }
  resize();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
  document.addEventListener('visibilitychange',sync);
  reduce.addEventListener('change',()=>{if(reduce.matches){playing=false;sync()}});
  toggle.onclick=()=>{playing=!playing;sync()};
  toggle.hidden=false;
  sync();
})();
