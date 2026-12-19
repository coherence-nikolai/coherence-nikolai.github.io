function mapView(){
  const completed=done(), counts=reflectionCounts()
  const targets=starPoints.map(([x,y],i)=>
    `<button aria-label="${i+1}. ${areas[i].name}${completed.includes(i)?', explored':''}" title="${areas[i].name}" style="left:${x/3.6}%;top:${y/3}%" onclick="areaView(${i})"><span aria-hidden="true">${i+1}</span></button>`
  ).join('')
  const list=areas.map((a,i)=>{
    const explored=completed.includes(i)
    const detail=explored?'<small>'+esc(getOpt(i).insight)+'</small>':''
    const entries=counts[i]?'<small>'+counts[i]+' related journal '+(counts[i]===1?'entry':'entries')+'</small>':''
    return btn(`<b class="area-num${explored?' explored':''}">${i+1}</b><span>${a.name}${explored?' <em>✓ Explored</em>':''}${detail}${entries}</span>${icon('next')}`,'areaView('+i+')','row')
  }).join('')
  return `<h1>My constellation</h1><p><span class="sky-hint">Choose a star or its matching topic below. A gold ray shows your answer, with a second dot for a follow-up.</span><span class="list-hint">Choose any topic below.</span></p>
    <div class="space atlas">
      <div class="chart">${stars(completed,counts)}${targets}</div>
      <div class="star-key"><span>${completed.length} of ${areas.length} explored</span>${counts.some(Boolean)?'<span>Journal entries · up to 5 dots per star</span>':''}</div>
    </div>
    ${reflectionSwitch(true)}
    <div class="area-list">${list}</div>`
}

function quickTag(el,key,i){
 const val=contextFields[key][1][i]
 contextDraft[key]=contextDraft[key]===val?'':val
 el.parentElement.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',contextDraft[key]===contextFields[key][1][j]))
}
function checkGroup(key){
 const [title,values]=contextFields[key]
 const lines=['M3 15Q12 23 21 15M6 20Q12 24 18 20','M2 9Q7 6 12 9T22 9M2 15Q7 12 12 15T22 15','M1 12H6L9 4L13 20L17 8L19 12H23','M2 17Q6 1 12 12T22 6','M6 9A6 6 0 1 1 14 14Q12 15 12 17M12 21v.1']
 return `<div class="checkGroup ${key}" role="group" aria-label="${title}">${values.map((v,i)=>`<button aria-pressed="${contextDraft[key]===v}" onclick="quickTag(this,'${key}',${i})">${key==='energy'?`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${lines[i]||lines[4]}"/></svg>`:''}${esc(v)}</button>`).join('')}</div>`
}
function quickSave(){
 const tags={}
 for(const [k,[,values]] of Object.entries(contextFields))if(values.includes(contextDraft[k]))tags[k]=contextDraft[k]
 if(!noteDraft.trim()&&!Object.keys(tags).length){
   $('#quickError').textContent='Choose a tag or write a note first.'
   $('.energy button').focus()
   return
 }
 data.log.unshift({source:'My reflection',secondary:'',tip:noteDraft.trim(),rating:'Note',date:new Date().toLocaleDateString('en-AU'),...tags})
 contextDraft={};noteDraft='';save();go('log')
 const entry=$('#entry-0')
 if(entry){entry.insertAdjacentHTML('afterbegin','<p role="status">✓ Added to journal</p>');entry.focus()}
}
function homeView(){
 const completed=done(),n=completed.length,all=n===areas.length
 return `<div class="observatory">
   <div class="intro">
    <div class="eyebrow">${new Date().toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'long'})}</div>
    <h1>A moment<br><em>for you.</em></h1>
   </div>
   <button class="sky-link" aria-label="Open my constellation" onclick="go('map')"><span class="dayview">${gumScene()}</span><span class="nightview">${coastalSky(completed,reflectionCounts())}</span></button>
   <div class="actions">${btn((all?'View my stars':n?'Keep exploring':'Start exploring')+' '+icon('arrow'),all?"go('map')":"start()")}${link(icon('log')+' Journal','log','jump')}</div>
 </div>
 <p class="mid" style="margin:1em auto">Understand yourself at your own pace.</p>
 <section class="quick">
 <h2>How’s your energy?</h2>
 <p>Pick what feels close, or just write.</p>
 ${checkGroup('energy')}
 <details ${noteDraft||contextDraft.trigger||contextDraft.sensory?'open':''}><summary>Add a note or more tags</summary>
 ${noteBox(noteDraft,true)}
 <h3>Possible trigger</h3>${checkGroup('trigger')}<h3>Sensory experience</h3>${checkGroup('sensory')}</details>
 <div id="quickError" role="alert"></div>
 <div class="saveLine">${btn('Add to journal','quickSave()')}${link(icon('lock')+(saving?'Saving is on in this browser.':'Clears on reload or close.'),'privacy')}</div>
 </section>
 <div class="options-head"><h2>Explore your way</h2></div>
 <div class="tools">
 ${row('Write a note',"go('log');document.querySelector('#own').focus()",'Capture a thought in my journal','log')}
 ${row('My constellation',"go('map')",'Choose a topic to explore','map')}
 ${row('My operating manual',"go('book')",'Review and share my preferences','book')}
 </div>
 <footer>
 ${link('Workshop facilitator mode','workshop')}
 <div>Pattern 8 Universal<br>For reflection only. No scores or diagnoses.</div>
 <a href="/collection/study/" target="_blank" rel="noopener">Explore more apps</a>
 </footer>`
}
