const $=s=>document.querySelector(s),app=$('#app'),key='pattern.public.v8'
const paths={home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',map:'M5 14L9 5L19 9L14 19Z M5 12a2 2 0 1 0 .01 0M9 3a2 2 0 1 0 .01 0M19 7a2 2 0 1 0 .01 0M14 17a2 2 0 1 0 .01 0',now:'M1 12H5L8 5L12 19L16 8L18 12H23',book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',log:'M5 3H20V21H5Z M3 7H7 M3 12H7 M3 17H7 M11 8H16 M11 12H16',lock:'M5 10H19V21H5Z M8 10V7A4 4 0 0 1 16 7V10 M12 14V17',arrow:'M5 12H19M13 6L19 12L13 18',next:'M9 6L15 12L9 18',star:'M10 2Q11 12 20 13Q11 14 10 23Q9 14 1 13Q9 12 10 2ZM19 2V8M16 5H22'}
const icon=k=>`<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="${paths[k]}"/></svg>`
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const btn=(label,act,cls='cta')=>`<button class="${cls}" onclick="${act}">${label}</button>`
const link=(s,k,c='quiet')=>btn(s,"go('"+k+"')",c)
const row=(s,a,d='',k='')=>btn((k?'<i class="disc">'+icon(k)+'</i>':'')+'<span>'+s+(d?'<small>'+d+'</small>':'')+'</span>'+icon('next'),a,'row')
let data={answers:{},log:[],note:''},saving=false,idx,answer,tip,secondary='',noteDraft='',queue=[],source
let includeHelp=false,includeNote=false,stamp=null
let workshopCopyChanged=false, omittedAreas=new Set(), storageWarning=''
// Journal text is only displayed and exported. Tags are explicit selections.
let contextDraft={}
const contextFields={
 energy:['Energy',['Low','Steady','High','Changing','Unsure']],
 trigger:['Possible trigger',['Change of plan','Time pressure','Interruption','Social demands','Unclear task','Busy surroundings','No clear trigger']],
 sensory:['Sensory experience',['Comfortable','Too much sound','Too much light','Touch or texture','Strong smells','Too much at once','Wanted more input']]
}
function validContext(entry){
 return Object.entries(contextFields).every(([key,[,values]])=>entry[key]===undefined||values.includes(entry[key]))
}
function validCopy(d){
 return d && typeof d.note==='string' && Array.isArray(d.log) &&
 d.log.every(e=>e && ['source','tip','rating','date'].every(k=>typeof e[k]==='string') &&
 validContext(e) && (e.secondary==null||typeof e.secondary==='string')) &&
 d.answers && typeof d.answers==='object' && !Array.isArray(d.answers) &&
 Object.entries(d.answers).every(([i,v])=>/^\d+$/.test(i)&&String(+i)===i&&Array.isArray(v)&&v.length===2&&
 v.every(Number.isInteger)&&areas[i]?.options[v[0]]&&v[1]>=-1&&v[1]<areas[i].options[v[0]].choices.length)
}
try{
 stamp=localStorage.getItem(key)
 if(stamp!==null){
  const old=JSON.parse(stamp)
  if(!validCopy(old))throw Error()
  data=old;saving=true
 }
}catch{storageWarning='Cannot read browser storage. A previous copy may remain.'}
function save(){
 if(!saving)return
 try{
  if(localStorage.getItem(key)!==stamp)throw Error()
  const next=JSON.stringify(data)
  localStorage.setItem(key,next);stamp=next;storageWarning=''
 }catch{
  saving=false
  storageWarning='Saving stopped. This tab holds your latest changes. Another copy may remain in this browser. Download your data before reloading.'
  $('header').innerHTML=patternHeader()
  alert(storageWarning)
 }
}
function removeCopy(){
 try{localStorage.removeItem(key);stamp=null;saving=false;storageWarning='';return true}
 catch{alert('Could not confirm deletion. Check your browser’s site data settings.');return false}
}
function remember(){
 if(saving){
  if(!confirm('Remove the saved copy from this browser? You can continue in this tab.')||!removeCopy())return
 }else{
  if(stamp!==null&&!confirm('Replace previously stored data with the contents of this tab?'))return
  saving=true;save()
 }
 go('privacy')
}
let removed8=null,undoTimer8
function clearUndo8(){clearTimeout(undoTimer8);removed8=null;document.getElementById('undo8')?.remove()}
function restore8(){
 if(!removed8)return
 const {entry,next}=removed8
 const at=data.log.indexOf(next)
 data.log.splice(at<0?data.log.length:at,0,entry)
 clearUndo8();save();returnToEntry(data.log.indexOf(entry))
}
function wipe(){
 if(!confirm('Erase Mosaic answers, journal, feedback including tags and manual from this tab and this browser’s saved copy? Downloaded files will remain.'))return
 clearUndo8();const removed=removeCopy()
 saving=false
 data={answers:{},log:[],note:''}
 noteDraft=source=secondary=tip=''
 idx=answer=undefined
 queue=[];showReflections=false;contextDraft={}
 $('#paper').innerHTML=''
 if(!removed)storageWarning='Deletion failed. A previous copy may still be in browser storage.'
 go('privacy')
 if(removed)alert('Mosaic personal data cleared. Saving is off.')
}
function syncCopy(){
 if(!saving)return
 try{if(localStorage.getItem(key)===stamp)return}catch{}
 if(document.body.dataset.page==='workshop'){
  workshopCopyChanged=true;saving=false;storageWarning='Browser data changed during the workshop. Reload before continuing.'
  return
 }
 location.reload()
}
window.addEventListener('storage',e=>{if(e.key===key||e.key===null)syncCopy()})
window.addEventListener('pageshow',e=>{if(e.persisted)syncCopy()})
function privacyView(){
 return `<h1>Your privacy</h1>
 ${storageWarning?'<p role="alert">'+storageWarning+'</p>':''}
 <section><h2>${saving?'Saved in this browser':'Session only'}</h2>
 <p>${saving?'Saving is on. Anyone using this browser profile can open your data. Turning it off deletes the saved copy and keeps your work in this tab.':'By default, refreshing or closing clears your work. If you save, your answers, journal, feedback and manual text stay in this browser until erased or site data is cleared. Avoid saving on shared devices.'}</p>
 ${btn(saving?'Turn off saving':'Save in this browser','remember()')}</section>
 ${reflectionSwitch(false,true)}
 <section><h2>What stays private?</h2>
 <p>Mosaic does not send your answers or journal to a server. If you turn on saving, your data stays in this browser. Other pages on this site can access the same browser storage. Downloads are separate from the app.</p>
 <p>Workshop prompts collect no answers. Stop screen sharing before returning home.</p></section>
 <section><h2>Your data</h2><p>${done().length} areas answered · ${data.log.length} journal entries</p>
 <p>The JSON file includes answers, private journal notes, optional tags, feedback and manual text. Keep it somewhere safe. To share selected details, use the manual.</p>
 ${btn('Download my data (JSON)','exportData()','pill')}${link('Prepare a manual','book')}
 <p class="small">Erasing clears personal entries here and the saved copy. Downloads, other session-only tabs and cached app files are separate.</p>
 ${btn('Erase my data','wipe()','danger')}</section>${link('Home','home')}`
}
function exportData(){
 const answers=done().map(i=>{
  const o=getOpt(i)
  return {area:areas[i].name,question:areas[i].question,answer:o.label,followUp:o.follow,preference:o.choices[data.answers[i][1]]??null}
 })
 saveFile('Mosaic-private.json',JSON.stringify({answers,journal:data.log,manualText:data.note},null,2),'application/json')
}
function saveFile(name,text,type){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}))
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const done=()=>Object.keys(data.answers).map(Number)
function show(html){if(document.body.dataset.page==='home')document.body.dataset.page='explore';app.innerHTML='<div class="narrow">'+html+'</div>';topPage()}
function topPage(){window.scrollTo(0,0);const heading=app.querySelector('h1')||app;heading.tabIndex=-1;heading.focus({preventScroll:true})}
function go(k){includeNote=includeHelp=false;omittedAreas.clear();
 $('header').hidden=$('.bar').hidden=k==='workshop'
 $('header').innerHTML=patternHeader()
 $('nav').innerHTML=Object.entries({home:'Home',map:'My mosaic',log:'Journal',book:'Manual'}).map(([a,b])=>link(icon(a)+b,a,a===k?'on':'')).join('')
 $('nav .on')?.setAttribute('aria-current','page')
 document.body.dataset.page=k
 if(k==='home'){app.innerHTML=homeView();refreshScene();topPage();return}
 if(k==='workshop'){app.innerHTML='';workshop();window.scrollTo(0,0);return}
 if(k==='privacy')return show(privacyView())
 if(k==='map')return show(mapView())
 if(k==='log')return journal()
 if(k==='book')return manual()
}
function start(){queue=areas.map((_,i)=>i).filter(i=>!data.answers[i]);advance()}
function advance(){queue.sort((a,b)=>priority(b)-priority(a));if(!queue.length)return go('map');ask(queue.shift())}
function areaView(i){queue=[];if(data.answers[i])result(i);else ask(i)}
function ask(i){idx=i;const a=areas[i];show(`<div class="eyebrow">${a.name} · 1 of 2</div><progress aria-label="Areas explored" max="${areas.length}" value="${done().length}"></progress><p class="small">${reason(i)}</p><h1>${a.question}</h1><p>Choose the closest fit for you today.</p>${a.options.map((o,j)=>row(o.label,'follow('+j+')')).join('')}${btn('None fit · Skip','advance()','quiet')}${link('All areas','map')}`)}
function follow(j){answer=j;let o=areas[idx].options[j];show(`<div class="eyebrow">${areas[idx].name} · 2 of 2</div><h1>${o.follow}</h1><p>${o.label}</p>${o.choices.map((s,c)=>row(s,'record('+c+')')).join('')}${btn('Skip for now','record(-1)','quiet')}${btn('Back','ask(idx)','quiet')}`)}
function record(c){data.answers[idx]=[answer,c];save();result(idx)}
function getOpt(i){return areas[i].options[data.answers[i][0]]}
function summary(i){let o=getOpt(i),c=data.answers[i][1];return `<section><div class="eyebrow">${areas[i].name}</div><h2>${o.insight}</h2><p>${o.label}</p>${c>=0?'<small>'+o.follow+'</small><br><b>'+o.choices[c]+'</b>':''}</section>`}
function result(i){idx=i;show(summary(i)+`<section><div class="eyebrow">One idea to try</div><p>${getOpt(i).tip}</p>${btn('Record feedback','areaFeedback()','pill')}</section>${btn(queue.length?'Next area':'View constellation','advance()')}${btn('Change answer','ask(idx)','quiet')}${btn('Remove answer','delete data.answers[idx];save();go(\'map\')','quiet')}<p class="mid">${saving?'Saved in this browser':link('Keep my answers after closing','privacy')}</p>`)}
function areaFeedback(){secondary="";source=areas[idx].name;tip=getOpt(idx).tip;feedback('result(idx)')}
function feedback(back){show(`<div class="eyebrow">${esc(source)}</div><h1>${esc(tip)}</h1><section><h3>Add to my journal</h3><p>Choose a rating to add the topic, suggestion and date. ${saving?'Saving is on for this browser.':'This entry clears on refresh.'}</p>${contextForm()}${['Try later','Helped','No change','Made it harder'].map((s,i)=>btn(s,'addEntry(this.textContent)','pill')).join('')}</section>${btn('Back',back,'quiet')}${link('Done','home')}`)}
function contextForm(current={},keep=false){
 return `<details id="entry-tags" ${Object.keys(contextFields).some(k=>current[k])?'open':''}>
 <summary>Energy, triggers &amp; senses · optional</summary>
 <p class="small">Choose only what fits. Leave a field blank to skip or remove it. Tags stay out of your manual.</p>
 ${Object.entries(contextFields).map(([k,[label,values]])=>`<label>${label}<select autocomplete="off" id="tag-${k}" ${keep?'onchange="contextDraft[this.id.slice(4)]=this.value"':''}>
 <option value="">Leave blank</option>${values.map(v=>'<option '+(current[k]===v?'selected':'')+'>'+esc(v)+'</option>').join('')}</select></label>`).join('')}</details>`
}
function readTags(){
 const tags={}
 for(const k of Object.keys(contextFields)){
  const value=$('#tag-'+k)?.value
  if(contextFields[k][1].includes(value))tags[k]=value
 }
 return tags
}
function addEntry(rating,tags=readTags()){
 data.log.unshift({source,secondary,tip,rating,date:new Date().toLocaleDateString('en-AU'),...tags})
 save();go('log')
}
function own(){
 const t=$('#own').value.trim(),tags=readTags()
 if(!t&&!Object.keys(tags).length)return emptyEntry()
 secondary='';source='My reflection';noteDraft='';contextDraft={};tip=t;addEntry('Note',tags)
}
function emptyEntry(){
 $('#note-error').textContent='Add a few words or choose at least one tag.'
 $('#own').focus()
}
function noteBox(text,keep=false){
 return `<label>My note<textarea spellcheck="false" autocorrect="off" autocomplete="off" id="own" ${keep?'oninput="noteDraft=this.value"':''} rows="3" maxlength="1500" placeholder="What stood out today?">${esc(text)}</textarea></label><div role="alert" id="note-error"></div>`
}
const outcomes=['Try later','Helped','No change','Made it harder']
function editEntry(i){
 const e=data.log[i]
 show(`<h1>Edit journal entry</h1><p>${esc(e.date)} · ${esc(e.source)}</p>
 ${e.rating==='Note'?noteBox(e.tip):`<p>${esc(e.tip)}</p>
 <label>Feedback<select id="rating">${outcomes.map(r=>'<option '+(r===e.rating?'selected':'')+'>'+r+'</option>').join('')}</select></label>
 <label>Another topic<select id="other-topic"><option value="">Just this one</option>${[...new Set([...patternThemes.keys(),...areas.map(a=>a.name),e.secondary])].filter(t=>t&&t!==e.source).map(t=>'<option '+(t===e.secondary?'selected':'')+'>'+esc(t)+'</option>').join('')}</select></label>`}
 ${contextForm(e)}${btn('Save changes','updateEntry('+i+')')}${btn('Cancel','returnToEntry('+i+')','quiet')}`)
}
function updateEntry(i){
 const e=data.log[i],tags=readTags()
 if(e.rating==='Note'){
  const t=$('#own').value.trim()
  if(!t&&!Object.keys(tags).length)return emptyEntry()
  e.tip=t
 }else{
  e.rating=$('#rating').value
  e.secondary=$('#other-topic').value
 }
 for(const k of Object.keys(contextFields))delete e[k]
 Object.assign(e,tags);save();returnToEntry(i)
}
function returnToEntry(i){
 journal()
 $('#entry-'+i)?.focus()
}
function removeEntry(i){
 clearUndo8()
 removed8={entry:data.log.splice(i,1)[0],next:data.log[i]}
 save();journal()
 undoTimer8=setTimeout(clearUndo8,20000)
 document.querySelector('#undo8 button')?.focus()
}
function journal(){
 show(`<h1>My journal</h1>${removed8?'<section id="undo8" role="status">Entry removed. '+btn('Undo','restore8()','pill')+'</section>':''}<p>${saving?'Saved in this browser.':'Entries disappear on refresh unless you turn on saving.'}</p>
 ${insights()}<section>${noteBox(noteDraft,true)}${contextForm(contextDraft,true)}
 ${btn('Add a note or tags','own()')}${link('Saving options','privacy')}</section>
 ${data.log.length?'<h2>My entries · '+data.log.length+'</h2>':''}
 ${data.log.map((e,i)=>`<section tabindex="-1" id="entry-${i}"><div class="eyebrow">${esc(e.source)}${e.secondary?" + "+esc(e.secondary):""} · ${esc(e.date)}</div>
 ${e.tip?'<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(e.tip)+'</p>':''}
 ${Object.entries(contextFields).filter(([k])=>e[k]).map(([k,[label]])=>'<div><small>'+label+' · </small>'+esc(e[k])+'</div>').join('')}
 ${e.rating==='Note'?'':'<p><b>'+esc(e.rating)+'</b></p>'}
 ${btn('Edit','editEntry('+i+')','pill')}${btn('Remove','removeEntry('+i+')','quiet')}</section>`).join('')}`)
}
const manualAreas=()=>done().filter(i=>!omittedAreas.has(i))
function content(){return '<h1>My operating manual</h1><p>My own reflections and preferences. These may change with the situation.</p>'+insights(true)+manualAreas().map(summary).join('')+(includeNote&&data.note?'<section><h2>In my words</h2><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(data.note)+'</p></section>':'')+manualExtras(manualAreas())+(includeHelp?data.log:[]).filter(e=>e.rating==='Helped').map(e=>'<section><small>What helped · '+esc(e.source)+'</small><p>'+esc(e.tip)+'</p></section>').join('')}
function manual(){show(`<h1>My operating manual</h1><p>Choose which answers and suggestions to share. Journal notes stay private. ${saving?'Your manual text saves as you type, even when excluded from the shared copy.':'Your text clears on refresh.'}</p>
 ${done().length?'<section><h2>Answers to include</h2>'+done().map(i=>'<label class="check"><input type="checkbox" '+(omittedAreas.has(i)?'':'checked')+' onchange="this.checked?omittedAreas.delete('+i+'):omittedAreas.add('+i+')">'+esc(areas[i].name)+'</label>').join('')+'</section>':''}
 <p>In my words</p><textarea spellcheck="false" autocorrect="off" autocomplete="off" rows="4" maxlength="3000" aria-label="In my words" placeholder="My strengths, early signs I need a break, or how others can support me…" oninput="data.note=this.value;save()">${esc(data.note)}</textarea><section><label class="check"><input type="checkbox" onchange="includeNote=this.checked" ${includeNote?'checked':''}> Include my words above</label><label class="check"><input type="checkbox" onchange="includeHelp=this.checked" ${includeHelp?'checked':''}> Include strategies marked “Helped”</label></section>${btn('Preview manual','preview()')}${link('Explore areas','map')}${done().map(summary).join('')}`)}
function preview(){if(!manualAreas().length&&!(includeNote&&data.note.trim())&&!(includeHelp&&data.log.some(e=>e.rating==='Helped'))){alert('Choose something to include or explore one area first.');return}
 show(content()+btn('Print / Save PDF','printManual()')+btn('Download text','download()','pill')+btn('Edit','manual()','quiet')+'<p class="small">On iPhone, open the print preview and use Share to save a PDF to Files.</p>')}
function printManual(){$('#paper').innerHTML=content();window.print()}
window.addEventListener('afterprint',()=>{$('#paper').innerHTML=''})
function download(){
 const text=Array.from(app.querySelector('.narrow').children).filter(e=>e.matches('h1,section,p:not(.small)')).map(e=>e.innerText).join('\n\n')
 saveFile('My-Mosaic.txt',text,'text/plain')
}
go('home')
