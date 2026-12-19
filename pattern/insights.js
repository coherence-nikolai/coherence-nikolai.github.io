// Keep all derived values ephemeral. Only use named themes, structured feedback
// and answers. Free-text notes and raw descriptions are excluded.
const patternThemes = new Map([
  ['Sensory load',[1,3]], ['A change of plan',[6,2]],
  ['Keeping time in view',[3,6]], ['Room to choose',[7,0]],
  ['Finding words',[4,2]], ['Interruptions',[3,5]],
  ['Less to process',[5,1]], ['A thought keeps returning',[2,3]],
  ['Social energy',[9,4]], ['Changing gears',[6,0]],
  ['Getting absorbed',[3,8]], ['Keeping the thread',[5,4]],
  ['Pressure to get it right',[0,2]], ['Reading body cues',[8,2]],
  ['A strong feeling',[2,8]], ['Energy running low',[8,9]],
  ['Attention keeps moving',[3,1]], ['Finding a way in',[0,7]]
])
function areaLinks(title) {
  const known=patternThemes.get(title)
  if(known) return [...known]
  const i=areas.findIndex(a=>a.name===title)
  return i<0?[]:[i]
}
// Each first answer points towards an adjacent area worth exploring.
const relatedAreas = [[5,7,3],[3,3,6],[8,4,6],[8,5,6],[5,9,6],
                      [3,0,4],[2,5,7],[0,3,6],[1,3,2],[4,1,7]]
function topicEntries() {
  if(!showReflections)return []
  return data.log.filter(e=>e && ['Try later','Helped','Made it harder','No change'].includes(e.rating) && areaLinks(e.source).length)
}
function topicNames(e){
  return e.secondary!==e.source && areaLinks(e.secondary).length?[e.source,e.secondary]:[e.source]
}
function patternRank(i){
  if(data.answers[i])return [-1,'']
  if(!showReflections)return [0,'']
  let points=0,why=''
  for(const [index,[option]] of Object.entries(data.answers)) {
    if(relatedAreas[index]?.[option]===i) {
      points+=3
      why='Related to your answer about '+areas[index].name.toLowerCase()+'.'
    }
  }
  const linked=topicEntries().slice(0,12).flatMap(topicNames)
  let first=''
  linked.forEach((title,n)=>{
    const k=areaLinks(title).indexOf(i)
    if(k<0)return
    if(!first)first=title
    points+=(k===0?4:1)*(1-n/(linked.length+1))
  })
  if(first)why='Connected to “'+first+'” in your journal.'
  return [points,why]
}
function priority(i){return patternRank(i)[0]}
function reason(i){return patternRank(i)[1]}

// The manual reads only validated selections from the question bank.
// Each line follows the three situations in a single area.
const experimentContexts = [
  ['When the first step is unclear','When I know the steps but feel stuck','When I learn by diving in'],
  ['When the room pulls my attention away','When I want a little activity around me','When the same space feels different'],
  ['When a feeling hits quickly','When I’m ready to come back to a conversation','When I start looking for a solution'],
  ['When I need to pause something absorbing','When one idea leads to another','Between bursts of focus'],
  ['When I need thinking time','When I want to think aloud','When I’m ready to join in'],
  ['When I need to capture details','When the order matters','When I want to check my understanding'],
  ['When I need time to switch plans','When I need to understand a change','When I’m choosing a new approach'],
  ['When I want to see the purpose','When I want to see progress','When a routine feels dull'],
  ['When I notice an early body cue','When I might miss a body cue','When I can’t name a sensation yet'],
  ['After keeping track of how I come across','When I want quiet after company','When I want to stay connected']
]
const experimentChecks = [
  'Was it easier to make a start?', 'How did the space feel after a few minutes?',
  'Did I have enough room to respond in my own way?', 'Could I return to what mattered to me?',
  'Could I contribute when I wanted to?', 'What could I recall or check?',
  'What was clearer about the next step?', 'Did I want to keep going?',
  'Was it easier to notice what I needed?', 'How much energy did I have afterwards?'
]
function selectedSupports(allowed){
  const included=allowed&&new Set(allowed)
  const picks=[]
  areas.forEach((area,i)=>{
    if(included&&!included.has(i))return
    const answer=data.answers[i]
    if(!Array.isArray(answer)||!Number.isInteger(answer[0])||!Number.isInteger(answer[1]))return
    const [option,choice]=answer
    const preference=area.options[option]?.choices[choice]
    if(preference)picks.push({i,option,preference})
  })
  return picks
}
// Connect two choices only when they fit the same activity.
const experimentPairs = [
  [5,0,'From instructions to a first step'], [1,3,'Settling in and staying with a task'],
  [4,9,'During and after a discussion'], [0,7,'Starting and keeping going'],
  [3,8,'Making room for a body check while working'], [6,0,'Starting again after a change'],
  [4,5,'Following instructions in a group'], [1,9,'Choosing a space around social time'],
  [6,2,'When a change brings up a feeling']
]
function manualExtras(allowed){
  const picks=selectedSupports(allowed)
  if(!picks.length)return ''
  const get=i=>picks.find(p=>p.i===i)
  const pair=experimentPairs.find(([a,b])=>get(a)&&get(b))
  const steps=pair?[get(pair[0]),get(pair[1])]:[picks[0]]
  const lines=steps.map(({i,option,preference})=>{
    const action=({
      '2.1':'I’d like to do that',
      '4.1':'I’d like to do that',
      '5.0':'I’d like to write down',
      '6.1':'I’d like to check',
      '7.0':'I’d like to think of'
    })[i+'.'+option]||'I’d like to try'
    return '<p>'+esc(experimentContexts[i][option])+', '+action+' <strong>'+
      esc(preference[0].toLowerCase()+preference.slice(1))+'</strong>.</p>'
  }).join('')
  return '<section><div class="eyebrow">An experiment I could try</div><h2>'+
    esc(pair?pair[2]:areas[steps[0].i].name)+'</h2>'+lines+
    '<p><strong>Afterwards</strong> · '+esc(experimentChecks[steps[0].i])+
    (pair?' '+esc(experimentChecks[steps[1].i]):'')+'</p></section>'
}
function supportList(allowed){
  const picks=selectedSupports(allowed)
  if(picks.length<2)return ''
  return '<section><h2>What I’d like to try</h2><ul style="padding-inline-start:1.25em">'+
    picks.map(({i,preference})=>'<li><strong>'+esc(areas[i].name)+'</strong> · '+esc(preference)+'</li>').join('')+'</ul></section>'
}
// This preference lasts only until reload. Do not replace the journal textarea.
let showReflections=false
function reflectionCounts(){
  return showReflections?starEntryCounts():areas.map(()=>0)
}
function toggleReflections(button,onMap,privacy=false){
  showReflections=!showReflections
  if(onMap)go('map')
  else button.closest('.reflections').outerHTML=reflectionSwitch(false,privacy)
  document.querySelector('.reflections button').focus({preventScroll:true})
}
function reflectionSwitch(onMap=false,privacy=false){
  return `<section class="reflections">
    <h2>Personal reflections</h2>
    <p class="small">${showReflections?'On until refresh.':'Off by default.'} Allow Pattern to use area answers, journal topics, tags and ratings to suggest stars, show recurring topics and recall helpful ideas. Written notes are excluded. Turning this off keeps your entries. This choice resets on refresh, even if saving is on.</p>
    <button aria-pressed="${showReflections}" class="${showReflections?'quiet':'cta'}" onclick="toggleReflections(this,${onMap},${privacy})">${showReflections?'Turn off reflections':'Show my patterns'}</button>
    ${onMap&&showReflections?link('See feedback','log'):''}
    ${!onMap&&!privacy&&showReflections?feedbackPatterns():''}
  </section>`
}
function insights(forManual=false){
  if(forManual===true)return supportList(manualAreas())
  return reflectionSwitch()+(showReflections&&!data.log.length?manualExtras():'')
}
function feedbackPatterns(){
  if(!showReflections)return ''
  const logs=topicEntries()
  const contexts=contextObservations()
  if(!logs.length)return contexts+'<hr><p>Record feedback on an idea to see it here. Add a second entry about the same topic to see it repeat.</p>'+(data.log.length?manualExtras():'')
  const topics=new Map(),pairs=new Map()
  const add=(map,key,rating)=>{
    if(!map.has(key))map.set(key,[])
    map.get(key).push(rating)
  }
  for(const e of logs){
    const names=topicNames(e)
    names.forEach(name=>add(topics,name,e.rating))
    if(names.length===2)add(pairs,names.sort().join(' + '),e.rating)
  }
  const counts=ratings=>['Helped','No change','Made it harder','Try later']
    .map(r=>[r,ratings.filter(x=>x===r).length]).filter(([,n])=>n)
    .map(([r,n])=>r+' · '+n).join(' &nbsp; / &nbsp; ')
  const recurring=map=>[...map].filter(([,r])=>r.length>=2).sort((a,b)=>b[1].length-a[1].length)
  const frequent=recurring(topics),together=recurring(pairs)
  const mixed=frequent.find(([,r])=>r.includes('Helped')&&(r.includes('No change')||r.includes('Made it harder')))
  const [name,ratings]=mixed||together[0]||frequent[0]||[logs[0].source,[logs[0].rating]]
  const observed=ratings.filter(r=>r!=='Try later')
  const helped=observed.filter(r=>r==='Helped').length
  const evidence=observed.length?
    observed.length===1?'Your one rating was “'+observed[0]+'”.':
    'You marked '+helped+' of '+observed.length+' rated entries as “Helped”.':
    'Only “Try later” entries so far. There’s no outcome yet.'
  const question=mixed?'What was different about the times it helped?':
    !observed.length?'When might you want to try this?':
    together.length?'Which of these two topics did you notice first?':
    helped?'What would make it easier to try that again?':
    'What would you change or leave out next time?'
  const rows=entries=>entries.slice(0,3).map(([name,r])=>
    '<p><strong>'+esc(name)+'</strong> · '+r.length+' entries<br><small>'+counts(r)+'</small></p>').join('')
  const details=frequent.length?'<details><summary><strong>Recurring topics</strong></summary>'+
    rows(frequent)+(together.length?'<h3>Appearing together</h3>'+rows(together):'')+
    '<small>Up to three of each are shown. An entry can mention two topics. Feedback applies to the whole entry.</small></details>':''
  return `<hr><div class="eyebrow">My feedback · ${logs.length} ${logs.length===1?'entry':'entries'}</div>
    <p class="small">${counts(logs.map(e=>e.rating))}</p>
    <h3>${esc(name)}</h3><p>${evidence} ${question}</p>
    <small>“Try later” is excluded from outcomes. Each rating covers the whole entry.</small>
    ${details}${strategyObservations(logs)}${contexts}`
}

// Compare equal, adjacent sets of records by creation order, never by parsed
// locale dates. Missing observations do not count as negative results.
function compareRecords(records,values,read){
 const size=Math.min(5,Math.floor(records.length/2))
 if(size<2)return ''
 const recent=records.slice(0,size),earlier=records.slice(size,size*2)
 const count=(list,v)=>list.filter(e=>read(e)===v).length
 const lines=values.map(v=>{
  const now=count(recent,v),before=count(earlier,v)
  return now+before?'<li>'+esc(v)+' · '+now+' of '+size+' recent, '+before+' of '+size+' earlier</li>':''
 }).join('')
 return '<ul>'+lines+'</ul>'
}
function contextObservations(){
 if(!showReflections)return ''
 const fields=Object.entries(contextFields)
 const comparisons=[],repeated=[]
 for(const [k,[label,values]] of fields){
  const records=data.log.filter(e=>values.includes(e[k]))
  const comparison=compareRecords(records,values,e=>e[k])
  if(comparison)comparisons.push('<h3>'+label+'</h3>'+comparison)
  for(const v of values){
   const matches=records.filter(e=>e[k]===v)
   if(matches.length>=2)repeated.push([label+' · '+v,matches.length,records.length])
  }
 }
 const rated=topicEntries().filter(e=>e.rating!=='Try later')
 const results=compareRecords(rated,['Helped','No change','Made it harder'],e=>e.rating)
 if(results)comparisons.unshift('<h3>Rated ideas</h3>'+results)
 const tags=repeated.sort((a,b)=>b[1]-a[1]).map(([name,n,total])=>'<li>'+esc(name)+' · '+n+' of '+total+'</li>').join('')
 return (tags?'<hr><h3>Tags I chose more than once</h3><ul>'+tags+'</ul><small>Each total counts only entries where you filled in that field.</small>':'')+
 (comparisons.length?'<details><summary><strong>Recent and earlier entries</strong></summary><p class="small">For each field, compare the newest entries with the same number just before them, up to five per group. Entry order stays the same after edits. Blank fields and pending ratings are skipped.</p>'+comparisons.join('')+'<small>These counts describe what you recorded. They can’t tell you what caused a change.</small></details>':'<p class="small">Compare recent and earlier entries after four ratings or four uses of the same field.</p>')
}
function strategyObservations(logs){
 if(!showReflections)return ''
 // Exact identity of the selected suggestion only. Never group journal prose.
 const groups=new Map()
 for(const e of logs){
  if(e.rating==='Note'||e.rating==='Try later')continue
  const id=JSON.stringify([e.source,e.tip])
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(e)
 }
 let html=''
 for(const entries of groups.values()){
  if(entries.length<2)continue
  const summary=['Helped','No change','Made it harder'].map(r=>[r,entries.filter(e=>e.rating===r).length]).filter(([,n])=>n)
  html+='<p><strong>'+esc(entries[0].source)+'</strong><br>'+esc(entries[0].tip)+'<br><small>'+summary.map(([r,n])=>r+' · '+n).join(' / ')+'</small></p>'
 }
 return html?'<details><summary><strong>Ideas I rated more than once</strong></summary>'+html+'</details>':''
}
