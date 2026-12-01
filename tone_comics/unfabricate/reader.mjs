const pages=[...document.querySelectorAll('[data-page]')];
const select=document.querySelector('#page-select'), previous=document.querySelector('#previous'), next=document.querySelector('#next'), status=document.querySelector('#page-status');
let index=0;
select.replaceChildren(...pages.map((page,i)=>{const option=document.createElement('option');option.value=i+1;option.textContent=i===0?'1 · Cover':`${i+1} of ${pages.length}`;return option;}));
function render(scroll=false){
 const n=Number(new URLSearchParams(location.search).get('page'));
 index=Number.isInteger(n)&&n>=1&&n<=pages.length?n-1:0;
 pages.forEach((page,i)=>page.hidden=i!==index);
 const image=pages[index].querySelector('img');image.loading='eager';image.fetchPriority='high';
 select.value=index+1;previous.disabled=index===0;next.disabled=index===pages.length-1;
 status.textContent=`${index===0?'Cover · ':''}PDF page ${index+1} of ${pages.length}`;
 if(scroll)document.querySelector('#reader').scrollIntoView({block:'start',behavior:'instant'});
}
function go(n){if(n<1||n>pages.length)return;const url=new URL(location.href);url.searchParams.set('page',n);history.pushState(null,'',url);render(true);}
previous.addEventListener('click',()=>go(index));next.addEventListener('click',()=>go(index+2));select.addEventListener('change',()=>go(Number(select.value)));
document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('input,textarea,select,button,[contenteditable]'))return;if(e.key==='ArrowRight'){e.preventDefault();go(index+2);}if(e.key==='ArrowLeft'){e.preventDefault();go(index);}});
addEventListener('popstate',()=>render(true));render();document.querySelector('.reader-tools').hidden=false;
