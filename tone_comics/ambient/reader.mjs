/* Enhancement only: all original pages remain readable without JavaScript. */
const issues=[...document.querySelectorAll('[data-issue]')];
const issueSelect=document.querySelector('#issue-select');
const pageSelect=document.querySelector('#page-select');
const previous=document.querySelector('#previous');
const next=document.querySelector('#next');
const status=document.querySelector('#page-status');
let currentIssue=1,currentPage=0;
function render({scroll=false}={}){
 const query=new URLSearchParams(location.search);
 const requestedIssue=Number(query.get('issue'))||1;
 const issue=issues.find(item=>Number(item.dataset.issue)===requestedIssue)||issues[0];
 const pages=[...issue.querySelectorAll('[data-page]')];
 const requestedPage=Number(query.get('page'))||0;
 const page=pages.find(item=>Number(item.dataset.page)===requestedPage)||pages[0];
 currentIssue=Number(issue.dataset.issue);currentPage=Number(page.dataset.page);
 const image=page.querySelector('img');image.loading='eager';image.fetchPriority='high';
 issues.forEach(item=>item.hidden=item!==issue);
 document.querySelectorAll('[data-page]').forEach(item=>item.hidden=item!==page);
 issueSelect.value=String(currentIssue);
 pageSelect.replaceChildren(...pages.map(item=>{const option=document.createElement('option');option.value=item.dataset.page;option.textContent=Number(item.dataset.page)===0?'Cover':`Page ${item.dataset.page}`;return option;}));
 pageSelect.value=String(currentPage);
 const index=pages.indexOf(page);previous.disabled=index===0;next.disabled=index===pages.length-1;
 status.textContent=`Issue ${currentIssue} · ${currentPage===0?'Cover':`Original page ${currentPage} of ${issue.dataset.expected}`}`;
 document.querySelectorAll('.issue-card').forEach(card=>{if(new URL(card.href).searchParams.get('issue')===String(currentIssue))card.setAttribute('aria-current','true');else card.removeAttribute('aria-current');});
 if(scroll)document.querySelector('#reader').scrollIntoView({block:'start',behavior:'instant'});
}
function navigate(issue,page=0){const url=new URL(location.href);url.search=`?issue=${issue}${page?`&page=${page}`:''}`;history.pushState(null,'',url);render({scroll:true});}
function move(direction){const issue=issues.find(item=>Number(item.dataset.issue)===currentIssue);const pages=[...issue.querySelectorAll('[data-page]')];const index=pages.findIndex(item=>Number(item.dataset.page)===currentPage);const destination=pages[index+direction];if(destination)navigate(currentIssue,Number(destination.dataset.page));}
issueSelect.addEventListener('change',()=>navigate(Number(issueSelect.value)));
pageSelect.addEventListener('change',()=>navigate(currentIssue,Number(pageSelect.value)));
previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
document.querySelector('.issue-cards').addEventListener('click',event=>{const anchor=event.target.closest('a');if(!anchor||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;event.preventDefault();navigate(Number(new URL(anchor.href).searchParams.get('issue')));document.querySelector('#reader').focus({preventScroll:true});});
document.addEventListener('keydown',event=>{if(event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey||event.target.closest('input,textarea,select,button,[contenteditable]'))return;if(event.key==='ArrowRight'){event.preventDefault();move(1);}else if(event.key==='ArrowLeft'){event.preventDefault();move(-1);}});
addEventListener('popstate',()=>render({scroll:true}));
document.querySelector('.reader-tools').hidden=false;document.body.dataset.enhanced='true';render();
