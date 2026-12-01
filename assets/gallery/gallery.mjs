// Progressive enhancements only: complete app cards and book pages exist in HTML.
const historic={ 'practice-hall':'/collection/tone/','tone-apps':'/collection/tone/','tone-companions':'/collection/tone/','quiet-garden':'/collection/insight/','sota-family':'/collection/insight/','workshop':'/collection/study/','study-support':'/collection/study/','neurodivergent-support':'/collection/study/','observatory':'/collection/laboratory/','experiments':'/collection/laboratory/','apps':'/collection/','labs':'/collection/','places':'/collection/','stories':'/tone_comics/','tone-comics':'/tone_comics/','other-work':'/tone_comics/','welcome':'/about/','return':'/about/'};
function followHistoric(){let key;try{key=decodeURIComponent(location.hash.slice(1));}catch{return;}if(['/', '/index.html','/collection/','/collection/index.html'].includes(location.pathname)&&historic[key])location.replace(historic[key]);}
followHistoric();addEventListener('hashchange',followHistoric);
const controls=document.querySelector('.g-filter-controls');
if(controls){
 const cards=[...document.querySelectorAll('[data-app]')],search=controls.querySelector('[data-app-search]'),filter=controls.querySelector('[data-app-filter]'),count=document.querySelector('[data-app-count]'),empty=document.querySelector('.g-empty');
 const normalize=s=>s.toLocaleLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
 function apply(){const terms=normalize(search.value).trim().split(/\s+/).filter(Boolean);let n=0;for(const card of cards){const matches=(filter.value==='all'||card.dataset.collection===filter.value)&&terms.every(term=>normalize(card.dataset.search).includes(term));card.hidden=!matches;if(matches)n++;}count.textContent=`${n} ${n===1?'app':'apps'}${n===cards.length?' across four collections':' found'}`;empty.hidden=n>0;}
 function clear(){search.value='';filter.value='all';apply();search.focus();}
 search.addEventListener('input',apply);filter.addEventListener('change',apply);controls.querySelector('[data-app-reset]').addEventListener('click',clear);document.querySelector('[data-empty-reset]').addEventListener('click',clear);controls.hidden=false;
}
const pages=[...document.querySelectorAll('[data-book-page]')];
if(pages.length){
 const select=document.querySelector('[data-book-select]'),prev=document.querySelector('[data-book-prev]'),next=document.querySelector('[data-book-next]'),status=document.querySelector('[data-book-status]');let current=1;
 select.replaceChildren(...pages.map((p,i)=>{const o=document.createElement('option');o.value=i+1;o.textContent=i===0?'1 · Cover':`${i+1} of ${pages.length}`;return o;}));
 function render(scroll=false){const value=Number(new URLSearchParams(location.search).get('page'));current=Number.isInteger(value)&&value>=1&&value<=pages.length?value:1;pages.forEach((p,i)=>p.hidden=i!==current-1);const image=pages[current-1].querySelector('img');image.loading='eager';image.fetchPriority='high';select.value=current;prev.disabled=current===1;next.disabled=current===pages.length;status.textContent=`PDF page ${current} of ${pages.length}`;if(scroll)document.querySelector('.g-reader').scrollIntoView({block:'start',behavior:'instant'});}
 function go(page){if(page<1||page>pages.length)return;const url=new URL(location.href);url.searchParams.set('page',page);history.pushState(null,'',url);render(true);}
 prev.addEventListener('click',()=>go(current-1));next.addEventListener('click',()=>go(current+1));select.addEventListener('change',()=>go(Number(select.value)));addEventListener('popstate',()=>render(true));document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('input,select,textarea,button,[contenteditable]'))return;if(e.key==='ArrowLeft'){e.preventDefault();go(current-1);}if(e.key==='ArrowRight'){e.preventDefault();go(current+1);}});render();document.querySelector('.g-reader-tools').hidden=false;
}
