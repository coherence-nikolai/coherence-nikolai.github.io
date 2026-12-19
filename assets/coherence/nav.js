const menu = document.querySelector('.mast details');
if (menu) {
  document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false });
  document.addEventListener('focusin', e => { if (!menu.contains(e.target)) menu.open = false });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
}
const surface = document.querySelector('.wave canvas');
if (surface) {
  const draw = () => {
    const w = surface.clientWidth, h = surface.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    surface.width = w * scale;
    surface.height = h * scale;
    const c = surface.getContext('2d');
    c.scale(scale, scale);
    const peak = x => Math.exp(-x*x);
    for (let i=0;i<72;i++) {
      const t = i/71;
      c.beginPath();
      c.strokeStyle = i%9 ? 'rgba(255,178,125,.76)' : '#fff4dc';
      c.lineWidth = i%9 ? .85 : 1.45;
      for (let j=0;j<=520;j++) {
        const x = j/520;
        const y = .58+.29*t + .066*Math.sin(13*x+6*t)
          - .5*peak((x-.79+.25*t)*9)*(1-t)
          - .21*peak((x-.55-.28*t)*7)
          - .19*peak((x-.26+.22*t)*10)*t
          + .035*Math.sin(38*x+9*t);
        c.lineTo(x*w,y*h);
      }
      c.stroke();
    }
  };
  draw();
  new ResizeObserver(draw).observe(surface);
}
