/* A small sky, drawn from a fixed seed so the stars stay put between visits. */
const starPoints = [
    [45,177,3.1,1], [94,111,4.7,0], [159,133,3.4,1],
    [178,62,3.2,2], [250,82,5.6,1], [308,135,3.1,0],
    [258,164,3.6,1], [230,243,4.1,0], [181,194,5.3,2], [105,217,2.7,1]
  ];
function starEntryCounts(){
  const counts=starPoints.map(()=>0)
  for(const entry of topicEntries()){
    const links=new Set(topicNames(entry).map(t=>areaLinks(t)[0]))
    for(const i of links)if(Number.isInteger(i))counts[i]++
  }
  return counts
}
function stars(done = [], counts=starEntryCounts()) {
  const points=starPoints;
  const id = 'sky' + (stars.serial = (stars.serial || 0) + 1);
  const palette = ['#ffe4ae', '#9bf7de', '#ffaf89'];
  let seed = 317;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const f = n => +n.toFixed(1);
  const light = (x,y,r,c,alpha) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${id}-${c})" opacity="${alpha}"/>`;
  const gleam = (x,y,r,turn) =>
    `<path transform="translate(${x} ${y}) rotate(${turn}) scale(${r})" d="M0-1 Q.035-.05 .72 0 Q.035.05 0 1 Q-.035.05-.72 0 Q-.035-.05 0-1" fill="#fffbe7"/>`;
  const gradients = palette.map((col,i) =>
    `<radialGradient id="${id}-${i}"><stop stop-color="${col}"/><stop offset=".19" stop-color="${col}" stop-opacity=".48"/><stop offset=".47" stop-color="${col}" stop-opacity=".15"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>`).join('');
  let sky = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 300" aria-hidden="true" focusable="false" style="width:100%;height:100%;display:block"><defs>${gradients}</defs>`;
  sky += light(173,146,142,1,.115) + light(255,95,94,1,.13) + light(124,186,94,2,.075);
  const dust = Array(9).fill('');
  for (let i=0; i<1850; i++) {
    let x = rand()*340+10, y = rand()*284+8;
    if (i>770) y = 152 - (x-180)*.53 + 25*Math.sin(x/34) + (rand()+rand()+rand()-1.5)*73;
    if (((x-180)/170)**2 + ((y-150)/146)**2 > 1) continue;
    const bin = Math.floor(rand()*3)*3 + Math.floor(rand()**3*3);
    dust[bin] += `M${f(x)} ${f(y)}h.01`;
  }
  sky += dust.map((d,i) =>
    `<path d="${d}" stroke="${palette[Math.floor(i/3)]}" stroke-width="${[.7,1,1.5][i%3]}" stroke-linecap="round" opacity="${[.39,.56,.82][i%3]}"/>`).join('');
  sky += '<g fill="none" stroke-width=".65">';
  [[166,68,-27,.48,0],[153,94,-27,.24,1],[128,103,39,.28,0],[143,55,38,.2,1],[135,133,0,.35,0]].forEach(([a,b,angle,o,c],i)=>{
    sky += `<ellipse cx="180" cy="150" rx="${a}" ry="${b}" transform="rotate(${angle} 180 150)" stroke="${palette[c]}" opacity="${o}" ${i===4?'stroke-dasharray="1 4"':''}/>`;
  });
  // A fine graduated arc frames the chart.
  for(let j=0;j<120;j++){
    const major=j%10===0;
    sky += `<path transform="rotate(${j*3} 180 150)" d="M180 12v${major?7:j%5===0?4:2}" stroke="#ffdf9b" opacity="${major?.84:.42}" stroke-width="${major?1.1:.7}"/>`
  }
  sky += '</g>';
  for (const [x,y,c] of [[71,153,0],[131,57,1],[276,211,2],[67,233,2],[282,56,0],[145,246,1],[211,120,1],[326,160,1]]) {
    sky += light(x,y,10,c,.48) + gleam(x,y,4+rand()*3,0);
  }
  const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,0],[2,8],[6,8],[2,4],[4,6],[1,9],[1,3],[2,6],[2,9]];
  edges.forEach(([i,j],k) => {
    const [x,y] = points[i], [u,v] = points[j];
    const lit = done.includes(i) && done.includes(j);
    sky += `<path d="M${x} ${y}L${u} ${v}" stroke="${lit?'#fff0a9':'#e0f6de'}" stroke-width="${lit?1.45:.95}" opacity="${lit?.95:k<12?.7:k<15?.46:.28}" ${k>14&&!lit?'stroke-dasharray="2 3"':''}/>`;
  });
  points.forEach(([x,y,r,c],i)=>{
    const lit = done.includes(i);
    const linked=counts[i];
    // Each answer changes a ray's direction. An optional follow-up adds a smaller satellite.
    if(lit && typeof data!=='undefined' && data.answers?.[i]){
      const [choice,detail]=data.answers[i]
      const a=choice*2*Math.PI/areas[i].options.length+.45
      const px=x+29*Math.cos(a),py=y+29*Math.sin(a)
      sky+=`<path d="M${x} ${y}L${px} ${py}" stroke="#ffedbb" opacity=".85"/><circle cx="${px}" cy="${py}" r="3" fill="#ffdfa6"/>`
      if(detail>=0)sky+=`<circle cx="${px+8*Math.cos(detail*2)}" cy="${py+8*Math.sin(detail*2)}" r="2" fill="#ffdfa6"/>`
    }
    for(let k=0;k<Math.min(5,linked);k++){
      sky+='<circle cx="'+(x+22*Math.cos(-3.35+k*.29))+'" cy="'+(y+22*Math.sin(-3.35+k*.29))+'" r="2.5" fill="#92ffdf"/>'
    }
    if (lit) {
      r += 1.15;
      sky += `<g fill="none" stroke="#ffe6a3"><circle cx="${x}" cy="${y}" r="14" stroke-width="1.25"/><circle cx="${x}" cy="${y}" r="18" opacity=".58" stroke-dasharray="1 3"/></g>`;
    }
    sky += light(x,y,r*9,c,.72) + light(x,y,r*3,c,.96);
    sky += `<circle cx="${x}" cy="${y}" r="${r}" fill="${palette[c]}"/>`;
    sky += '<g class="shine" style="animation-delay:-'+(i*1.7)+'s">' + gleam(x,y,r*4.1,0) + gleam(x,y,r*1.84,45) + '</g>';
    sky += `<circle cx="${x}" cy="${y}" r="${r*.55}" fill="#fffef0"/>`;
  });
  return sky + '</svg>';
}

// A coastal dusk. All positions are fixed, including the small highlights on the water.
function coastalSky(completed, counts){
  let seed=6023
  const rnd=()=> (seed=seed*16807%2147483647)/2147483647
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const specks=repeat(205,()=>`<circle cx="${Math.round(rnd()*600)}" cy="${Math.round(rnd()*275)}" r="${(.3+rnd()).toFixed(1)}" opacity="${(.12+rnd()*.65).toFixed(2)}"/>`)
  const waves=repeat(135,i=>{
    const y= Math.floor(rnd()*80)
    const x= i<58?Math.round(117+(rnd()-.5)*(30+y*2)):Math.round(600*rnd())
    return `<path d="M${x} ${320+y}h${Math.ceil(3+rnd()*26)}" opacity="${(.05+rnd()*.47).toFixed(2)}"/>`
  })
  function bloom(x,y,rotation,scale){
    return `<g transform="translate(${x} ${y}) rotate(${rotation}) scale(${scale})">
     ${repeat(39,i=>{
       const angle=(i*137)%145-72, h=Math.round(17+rnd()*12)
       return `<g transform="rotate(${angle})"><path d="M0 0q-4 -7 0 -${h}" fill="none" stroke="${['#fc7965','#ffb777','#ec5671'][i%3]}" stroke-width="1.2"/><circle cy="-${h}" r="1.25" fill="#ffe49e"/></g>`
     })}
     <path d="M-11 -4Q0 20 11 -4Z" fill="#b24557"/><path d="M-11 -4L-4 3L5 -5Z" fill="#ff977a"/>
    </g>`
  }
  const foliage=[[556,256,-75,.84],[559,253,-38,1],[562,249,-21,.88],[571,217,-53,.95],[571,218,-22,1.2],[582,186,-81,1],[580,187,-47,.78],[598,172,-51,1.23],[599,173,-16,.86],[517,311,-107,1],[517,311,-76,1.3],[517,311,-51,1.12],[535,303,-33,1.05],[446,365,-98,.93],[446,365,-77,.98],[484,350,-42,1.3],[581,318,-20,1.27],[596,277,-17,1.14],[588,348,-150,1.14],[533,371,-88,1.4],[569,377,-43,1.5],[543,340,-95,1.16],[588,383,-100,1.23]]
  const leaves=foliage.map(([x,y,r,s],i)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M0 0C-17 -32 1 -39 14 -81C16 -52 3 -32 0 0" fill="${['#427e80','#78b2a2','#19536a','#306b74'][i%4]}"/><path d="M0 0Q-6 -25 12 -74" stroke="#c2ddb3" opacity=".52" fill="none" stroke-width=".8"/></g>`).join('')
  return `<svg aria-hidden="true" viewBox="0 0 600 400" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#101d40"/><stop offset=".46" stop-color="#23557a"/><stop offset=".65" stop-color="#967998"/><stop offset=".78" stop-color="#fbb18a"/><stop offset="1" stop-color="#1b3b57"/></linearGradient>
    <linearGradient id="ocean" x2="0" y2="1"><stop stop-color="#ec9b8a"/><stop offset=".22" stop-color="#936e88"/><stop offset="1" stop-color="#13324c"/></linearGradient>
    <radialGradient id="moonGlow"><stop stop-color="#ffefad" stop-opacity=".47"/><stop offset="1" stop-color="#ffdd96" stop-opacity="0"/></radialGradient>
   </defs>
   <path fill="url(#dusk)" d="M0 0H600V400H0Z"/>
   <g fill="#fff3d9">${specks}</g>
   <g transform="translate(92 200) rotate(19)" fill="#fff6cf">
    <path d="M0 -32V42 M-23 -5L27 0" stroke="#d9edff" stroke-width=".8" opacity=".55"/>
    <circle cy="-32" r="3"/><circle cy="42" r="4"/><circle cx="-23" cy="-5" r="2.8"/><circle cx="27" r="3.6"/><circle cx="11" cy="14" r="1.8"/>
   </g>
   <circle cx="129" cy="105" r="76" fill="url(#moonGlow)"/>
   <path d="M137 82A25 25 0 1 0 151 118A22 22 0 0 1 137 82" fill="#ffedb4"/>
   <g class="constellation" transform="translate(153 3) scale(.94)">${stars(completed,counts).replace('style="width:100%;height:100%;display:block"','width="360" height="300"')}</g>
   <path fill="#78637c" d="M0 289L29 267L78 288L96 285L150 305L189 294L229 298L273 281L300 283L337 266L399 278L479 249L600 268V322H0Z"/>
   <path fill="#40476b" d="M0 283Q70 295 106 319H183L213 310L242 307L302 291L329 293L383 268L432 267L504 233L600 227V323H0Z"/>
   <path fill="url(#ocean)" d="M0 319H600V400H0Z"/>
   <g stroke="#ffddad" stroke-linecap="round">${waves}</g>
   <path fill="#223857" d="M600 231Q543 242 499 270L465 273L439 286L386 288L363 302L326 308L304 316L255 323L380 326L600 319Z"/>
   <path fill="#101f3b" d="M600 287L547 301L508 304L452 325L426 326L409 339L380 345L357 348L340 357L320 358L288 375L265 377L244 389L183 400H600ZM0 312Q28 321 44 345L78 354L104 376L147 387L172 400H0Z"/>
   <g fill="none" stroke="#12263d" stroke-width="6"><path d="M613 410Q530 322 601 152M596 390Q557 336 492 288M601 395Q515 345 426 369M598 382Q569 346 604 240"/></g>
   ${leaves}
   ${bloom(503,301,-42,.94)}${bloom(532,307,5,.75)}${bloom(473,348,-60,.62)}${bloom(582,189,-45,.73)}${bloom(596,174,4,.51)}
  </svg>`
}
