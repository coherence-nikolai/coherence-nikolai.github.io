// Breed Lab uses fictional inheritance of visible features. Every new cat starts
// from a fresh record, with no parent photos, clothing or private recordings.
const pick = list => list[Math.floor(Math.random()*list.length)]
const id = () => crypto.randomUUID()
const names = ['Miso','Peach','Chai','Suki','Pip','Waffle','Crumpet','Maple','Mochi','Daisy','Pudding','Nori','Jasper','Biscuit','Poppy','Boots','Basil','Toffee']
const temperament = cat => cat.personality || ['Curious','Brave','Dreamy','Playful','Gentle'][cat.coat%5]
const generation = cat => Math.min(999,Math.max(1,parseInt(cat.family?.generation)||1))
const nameOf = cat => String(cat.name||'').trim() || 'Mystery Whiskers'
const familyOf = cat => cat.family?.parents || []

function litter(parents,n,api){
 const batch=id(),available=names.filter(s=>!parents.some(p=>nameOf(p)===s)), seen=new Set()
 const gen=1+Math.max(...parents.map(generation))
 return Array.from({length:n},(_,index)=>{
  const kitten=api.newCat(),look=parents[index%2],eyes=parents[(index+1)%2]
  const paint=pick(parents),voice=pick(parents),mood=pick(parents)
  const inherit=(cat,fields)=>{for(const field of fields)if(cat[field]!==undefined)kitten[field]=cat[field]}
  kitten.name=available.splice(Math.floor(Math.random()*available.length),1)[0]
  kitten.id=id();kitten.age=0
  kitten.breed=''
  inherit(look,['coat'])
  inherit(eyes,['eye','right'])
  inherit(paint,['pattern','ink','paint'])
  inherit(pick(parents),['tone','tint'])
  for(const key of ['tail','ear','fur'])inherit(pick(parents),[key])
  kitten.personality=temperament(mood)
  kitten.scene=[0,1,3,2,0][index]
  kitten.voice=inheritVoice(voice,parents,api)
  const rare=Math.random()<.09
  if(rare){kitten.eye=1;kitten.right=4}
  // Preserve visible variety even when near-identical cats are paired.
  const appearance=()=>['coat','ear','fur','tail','eye','right','tone','tint','pattern'].map(k=>kitten[k]).join('|')
  for(let j=1;seen.has(appearance());j++) {
   kitten.ear=(kitten.ear+1)%4
   if(j%4===0) kitten.fur=(kitten.fur+1)%3
   if(j===12)break
  }
  seen.add(appearance())
  const traits=[nameOf(look)+'’s coat',rare?'Blue and lilac eyes':nameOf(eyes)+'’s eyes',nameOf(voice)+'’s pitch',kitten.personality]
  kitten.family={generation:gen,parents:parents.map(cat=>({id:cat.id,name:nameOf(cat)})),litter:batch,rare,traits}
  return kitten
 })
}

const maxFile=96*1024*1024
function restore(data,api){
 const rows=Array.isArray(data)?data:data?.cats
 if(!Array.isArray(rows)||!rows.length||rows.length>20000)throw Error('Choose a Catastic collection file with 1–20,000 cats.')
 const cats=new Map(),families=new Map()
 const valid=s=>typeof s==='string'&&s.length>0&&s.length<=120
 for(const row of rows){
  if(!valid(row?.id)||cats.has(row.id)||typeof row.name!=='string'||!Number.isInteger(row.coat))throw Error('Invalid or duplicate cat record.')
  cats.set(row.id,id())
 }
 return rows.map(row=>{
  const uid=cats.get(row.id),f=row.family
  const cat=api.clean({...row,id:uid,family:undefined})
  if(!cat||typeof cat!=='object')throw Error('Invalid cat.')
  cat.id=uid
  cat.favourite=row.favourite===true
  delete cat.family
  if(Array.isArray(f?.parents)&&f.parents.length===2&&f.parents.every(p=>valid(p?.id)&&p.id!==row.id)&&f.parents[0].id!==f.parents[1].id){
   const batch=valid(f.litter)?f.litter:id()
   if(!families.has(batch))families.set(batch,id())
   cat.family={generation:generation(row),litter:families.get(batch),rare:f.rare===true,
    traits:Array.isArray(f.traits)?f.traits.slice(0,4).filter(s=>typeof s==='string').map(s=>s.slice(0,60)):[],
    parents:f.parents.map(p=>({id:cats.get(p.id)||id(),name:nameOf(p).slice(0,32)}))}
  }
  return cat
 })
}

function el(tag,cls='',text=''){
 const e=document.createElement(tag)
 if(cls)e.className=cls
 if(text)e.textContent=text
 return e
}
const block=(cls='')=>el('div',cls)
function button(label,fn,cls=''){
 const b=el('button',cls,label)
 b.type='button'
 b.onclick=fn
 return b
}
function field(label,value,fn){
 const wrap=el('label','faField',label),input=el('input')
 input.maxLength=32;input.value=value;input.oninput=()=>fn(input.value);wrap.append(input)
 return wrap
}
function select(label,options,selected,fn){
 const s=el('select')
 s.setAttribute('aria-label',label)
 options.forEach((name,i)=>s.add(new Option(name,i,false,i===selected)))
 s.onchange=()=>fn(Number(s.value))
 return s
}

export async function familyView(view,container,c,api){
 const wrap=block('falbum'),lab=view==='Lab',top=block('faTitle'),body=block('faBody'),notice=block('faNote')
 container.replaceChildren(wrap);notice.setAttribute('role','status')
 wrap.append(top,notice,body)
 top.append(el('h1','',lab?'Breed Lab':'Family album'))
 const note=msg=>{notice.textContent=msg}
 let cats=[]
 try{cats=(await api.all()).sort((a,b)=>Number(b.date||0)-Number(a.date||0))}
 catch{note('This browser could not open your saved cats. Check site storage and reload.');return}
 const breed=cat=>cat.breed||api.names[cat.coat]||'Custom cat'
 const photo=(cat,small=false)=>{
  const art=el('canvas')
  art.width=art.height=small?200:380
  art.setAttribute('role','img');art.setAttribute('aria-label',nameOf(cat)+' · '+breed(cat))
  Promise.resolve(api.portrait(art,cat,false)).catch(()=>art.replaceWith(el('span','','Portrait unavailable')))
  return art
 }
 const print=(cat,small=false)=>{
  const card=block('faPrint')
  card.append(photo(cat,small),el('div','faName',nameOf(cat)))
  return card
 }
 // Fresh IDs make backups and generated litters append-only, even on retries.
 async function saveBatch(records){
  const written=[]
  try{for(const cat of records){await api.put(cat);written.push(cat.id)}}
  catch{
   const rolled=await Promise.allSettled(written.map(key=>api.remove(key)))
   note(rolled.some(r=>r.status==='rejected')?'Only part of the group saved. Check your Gallery.':'Could not save the group. Check storage space.')
   return false
  }
  return true
 }
 if(lab){
  top.append(button('My gallery',()=>api.show('Gallery')))
  const pool=[...cats]
  if(pool.length<2){
   const sample=(name,coat,eye,scene)=>({...api.newCat(),name,coat,eye,right:eye,scene,id:id(),fur:coat===16?1:0})
   if(!pool.length)pool.push(sample('Mango',0,3,0))
   pool.push(pool[0].coat===16?sample('Mango',0,3,0):sample('Luna',16,1,1))
  }
  const chosen=[0,1],head=block('faLab'),book=block('faPage'),tree=block('faPair'),results=block('faResults')
  head.append(tree,book);body.append(head,results)
  let size=3,children=[],surname='',saving=false
  const parents=()=>chosen.map(k=>pool[k])
  function showParents(){
   tree.replaceChildren()
   for(const [j,cat] of parents().entries()){
    const page=block('faParent')
    const choice=select('Parent '+(j+1),pool.map((p,k)=>nameOf(p)+' · '+breed(p)+(k>=cats.length?' (sample)':'')),chosen[j],v=>{
     if(chosen[1-j]===v)chosen[1-j]=chosen[j]
     chosen[j]=v;children=[];showParents();showResults()
    })
    page.append(print(cat),choice);tree.append(page)
    if(!j)tree.append(el('span','faHeart','♥'))
   }
  }
  function showResults(){
   results.replaceChildren()
   if(!children.length)return
   const band=block('faTitle'),grid=block('faLitter')
   band.append(el('h2','','Meet the litter'),el('span','faGen','Generation '+generation(children[0])))
   results.append(band,grid)
   children.forEach((cat,k)=>{
    const card=block('faPage faChild')
    card.append(photo(cat),field('Kitten '+(k+1),cat.name,v=>cat.name=v),el('p','',cat.family.traits.join(' · ')))
    if(cat.family.rare)card.append(el('span','faGen','Rare eye colours'))
    grid.append(card)
   })
   const actions=block('faActions'),save=button('Save family',async()=>{
    if(saving)return
    const samples=parents().filter(p=>!cats.includes(p))
    const additions=[...samples,...children].map((cat,k)=>({...cat,name:nameOf(cat),date:Date.now()+k,...(samples.includes(cat)?{}:{breed:surname.trim()||'Family mix'})}))
    saving=true;wrap.inert=true
    try{if(await saveBatch(additions))api.show('Gallery')}
    finally{saving=false;wrap.inert=false}
   },'faHot')
   actions.append(field('New breed name',surname,v=>surname=v),save)
   results.append(actions,el('p','faCaption',cats.length<2?'Saving adds the sample parents and kittens to your gallery.':'Saving adds the kittens to your gallery. Your original cats stay the same.'))
  }
  const count=select('Number of kittens',['3 kittens','4 kittens','5 kittens'],0,k=>{size=k+3;children=[];showResults()})
  const generate=button('Meet the kittens',()=>{
   children=litter(parents(),size,api);showResults();generate.textContent='Try another mix';results.scrollIntoView({block:'nearest'})
  },'faHot')
  book.append(el('h2','','Mix two cats'),el('p','','Pick a pair to imagine their kittens. Mix looks, personalities and sounds in this make-believe family tree.'))
  if(cats.length<2)book.append(el('p','faCaption','Try sample parents, or save two cats of your own first.'))
  book.append(count,generate)
  showParents()
  return
 }
 top.append(button('Breed Lab',()=>api.show('Lab')),button('＋ New cat',()=>api.edit(api.newCat()),'faHot'))
 const controls=block('faControls'),find=el('input'),summary=el('span','faGen'),grid=block('faGrid'),more=block('faMore')
 let tab=0,limit=12
 find.type='search';find.placeholder='Search cats and breeds';find.setAttribute('aria-label',find.placeholder)
 find.oninput=()=>{limit=12;list()}
 const filter=select('Show cats',['All cats','Favourites','Families','Painted','My voices','Outfits'],tab,v=>{tab=v;limit=12;list()})
 controls.append(find,filter,summary)
 const tools=el('details','faTools'),file=el('input')
 file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Import backup');file.hidden=true
 tools.append(el('summary','','Back up or restore'),el('p','','Backups include your saved cats, their photos, artwork and any recorded voices. Keep the file private. Imports add copies and leave existing cats untouched.'))
 const downloads=block('faActions')
 let urls=[]
 function clearLinks(){urls.forEach(u=>URL.revokeObjectURL(u));urls=[];downloads.replaceChildren()}
 function backup(){
  clearLinks()
  if(!cats.length)return note('Save a cat to start your collection.')
  let batch=[],size=0
  function link(){
   const blob=new Blob(['{"format":"catastic","version":1,"cats":[',batch.join(','),']}'],{type:'application/json'})
   const a=el('a','faHot','Download '+(urls.length+1)+' · '+batch.length+' '+(batch.length===1?'cat':'cats'))
   a.href=URL.createObjectURL(blob);urls.push(a.href)
   a.download='Catastic-'+new Date().toISOString().slice(0,10)+'-'+urls.length+'.json'
   downloads.append(a);batch=[];size=0
  }
  for(const cat of cats){
   const row=JSON.stringify(cat),bytes=new Blob([row]).size+1
   if(bytes>maxFile-256){clearLinks();return note('One cat exceeds the 96 MB backup limit. Reduce saved media first.')}
   if(size+bytes>maxFile-256||batch.length>=2500)link()
   batch.push(row);size+=bytes
  }
  if(batch.length)link()
  if(urls.length>1)downloads.prepend(el('p','','Save each part. Restore related cats together to keep family links, up to 256 MB per batch.'))
 }
 file.multiple=true
 file.onchange=async()=>{
  const files=Array.from(file.files);file.value=''
  if(!files.length)return
  if(files.reduce((total,file)=>total+file.size,0)>256*1024*1024)return note('Choose up to 256 MB per restore. Import larger albums in batches.')
  wrap.inert=true
  try{
   const raw=[]
   for(const part of files){
    if(part.size>maxFile)throw Error('large')
    const data=JSON.parse(await part.text()),rows=Array.isArray(data)?data:data?.cats
    if(!Array.isArray(rows)||rows.length>2500||rows.length+raw.length>20000)throw Error('bad file')
    raw.push(...rows)
   }
   const add=restore(raw,api)
   if(!confirm('Add '+add.length+' saved '+(add.length===1?'cat':'cats')+' as new copies?'))return
   if(await saveBatch(add)){
    cats.unshift(...add);find.value='';tab=0;filter.value='0';limit=12;clearLinks();list()
    note('Added '+add.length+' '+(add.length===1?'cat.':'cats.'))
   }
  }catch(e){note(e.message==='large'?'Each backup part must be under 96 MB.':'This backup could not be read. Choose the original Catastic JSON file or a matching set of parts.')}
  finally{wrap.inert=false}
 }
 tools.append(button('Prepare backup',backup),button('Import backup',()=>file.click()),file,downloads)
 tools.ontoggle=()=>{if(!tools.open)clearLinks()}
 const watcher=new MutationObserver(()=>{if(!wrap.isConnected){watcher.disconnect();clearLinks()}})
 if(container.isConnected)watcher.observe(document.body,{childList:true,subtree:true})
 const badges=el('details','faTools faBadges')
 const drawBadges=()=>{
  const counts=new Set(cats.map(cat=>breed(cat).toLowerCase()))
  const ownVoices=cats.filter(cat=>cat.voice?.clips?.length).length
  badges.replaceChildren(el('summary','','Scrapbook · '+counts.size+' '+(counts.size===1?'breed':'breeds')+' · '+cats.filter(t=>t.favourite).length+' favourites'))
  if(!badges.open)return
  const stats=block('faBranch')
  if(cats.length){
   const now=new Date(),day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000)
   const today=[...cats].sort((a,b)=>String(a.id).localeCompare(String(b.id)))[day%cats.length]
   const open=button('',()=>api.edit(today),'faNode')
   open.append(photo(today,true),el('span','',nameOf(today)))
   stats.append(el('h3','','Cat of the day'),open)
  }
  const marks=[
   ['Portrait maker',cats.length>0,'Save a portrait of your dream kitten.'],
   ['Fur artist',cats.some(cat=>cat.paint?.length),'Give a kitten two different coloured socks.'],
   ['Odd eyes',cats.some(cat=>cat.eye!==cat.right),'Try one gold eye and one blue eye.'],
   ['Costume club',cats.some(cat=>cat.outfit?.length||cat.extra),'Choose a bow and a hat for a special occasion.'],
   ['Family album',cats.some(cat=>cat.family?.parents?.length),'Mix two cats and save a litter.'],
   ['Three generations',cats.some(cat=>generation(cat)>2),'Choose a saved kitten as a parent in Breed Lab.']
  ]
  const trophies=block('faBranch')
  trophies.append(el('h3','','Stickers'))
  for(const [label,won] of marks)if(won)trophies.append(el('span','faGen',label))
  const challenge=marks.find(m=>!m[1])?.[2]||'Make a litter inspired by your favourite landscape.'
  badges.append(stats,trophies,el('p','','Creative idea · '+challenge),el('small','',ownVoices+' cats with recordings · '+cats.reduce((sum,cat)=>sum+(Number(cat.stars)||0),0)+' Camp stars'))
 }
 badges.ontoggle=drawBadges
 const tree=block('faTree')
 body.append(controls,badges,tools,tree,grid,more)
 function showTree(focus){
  tree.replaceChildren()
  if(!focus)return
  const cap=block('faTitle')
  cap.append(el('h2','',nameOf(focus)+'’s family'),button('Close',()=>showTree(null)))
  tree.append(cap)
  const lookup=new Map(cats.map(cat=>[cat.id,cat])),family=focus.family
  function branch(title,group){
   if(!group.length)return
   const band=block('faBranch')
   band.append(el('h3','',title))
   for(const ref of group){
    const cat=lookup.get(ref.id)
    if(!cat){band.append(el('span','faGen',nameOf(ref)+' · not saved'));continue}
    const tile=button('',()=>showTree(cat),'faNode')
    tile.append(photo(cat,true),el('span','',nameOf(cat)))
    band.append(tile)
   }
   tree.append(band)
  }
  const parents=familyOf(focus)
  const elders=new Map()
  for(const p of parents)for(const gp of familyOf(lookup.get(p.id)||{}))elders.set(gp.id,gp)
  branch('Grandparents',[...elders.values()])
  branch('Parents',parents)
  const main=block('faBranch')
  main.append(el('h3','','Generation '+generation(focus)),print(focus,true),el('p','',family?.traits?.join(' · ')||temperament(focus)),button('Edit '+nameOf(focus),()=>api.edit(focus)))
  tree.append(main)
  if(family?.litter)branch('Same litter',cats.filter(o=>o.family?.litter===family.litter&&focus.id!==o.id))
  const kids=cats.filter(o=>familyOf(o).some(p=>p.id===focus.id))
  branch('Kittens',kids)
  if(!kids.length&&!parents.length)tree.append(el('p','','Start a family with two saved cats in Breed Lab.'))
  tree.scrollIntoView({block:'start'})
 }
 function list(){
  drawBadges()
  const q=find.value.toLowerCase().trim()
  const parents=new Set(cats.flatMap(c=>familyOf(c).map(p=>p.id)))
  const matches=cats.filter(cat=>{
   const ok=[true,cat.favourite,parents.has(cat.id)||familyOf(cat).length,cat.paint?.length,cat.voice?.clips?.length||cat.voice?.presets?.length||cat.voice?.sounds?.meow,cat.outfit?.length||cat.extra][tab]
   return ok&&[nameOf(cat),breed(cat),temperament(cat),...familyOf(cat).map(nameOf)].join(' ').toLowerCase().includes(q)
  })
  summary.textContent=matches.length+' / '+cats.length+' cats'
  grid.replaceChildren();more.replaceChildren()
  if(!matches.length){
   more.append(el('p','',cats.length?'No cats match. Try a different search or filter.':'Create your first kitten in Studio, or try a sample pair in Breed Lab.'))
   return
  }
  for(const cat of matches.slice(0,limit)){
   const card=block('faCard'),frame=print(cat)
   const edit=button('',()=>api.edit(cat),'faPreview')
   edit.setAttribute('aria-label','Open '+nameOf(cat));edit.append(frame)
   const fav=button(cat.favourite?'♥':'♡',async()=>{
    fav.disabled=true
    const next={...cat,favourite:!cat.favourite}
    try{
     await api.put(next);cat.favourite=next.favourite;if(c.id===cat.id)c.favourite=next.favourite
     clearLinks();drawBadges();fav.textContent=next.favourite?'♥':'♡';fav.setAttribute('aria-pressed',String(next.favourite))
     if(tab===1)list()
    }catch{note('Could not update favourites. Check site storage.')}
    finally{fav.disabled=false}
   },'faFav')
   fav.setAttribute('aria-label','Favourite '+nameOf(cat));fav.setAttribute('aria-pressed',String(!!cat.favourite))
   const menu=block('faMenu')
   menu.append(button('Edit',()=>api.edit(cat)),button('Tree',()=>showTree(cat)),
    button('Copy',async e=>{
     const b=e.currentTarget;b.disabled=true
     const copy={...cat,id:id(),date:Date.now(),name:nameOf(cat).slice(0,27)+' copy',favourite:false}
     try{await api.put(copy);cats.unshift(copy);clearLinks();tab=0;filter.value='0';find.value='';list();note('Saved a copy of '+nameOf(cat)+'.')}
     catch{note('Could not save the copy. Check site storage.')}
     finally{b.disabled=false}
    }),button('Delete',async()=>{
     if(!confirm('Delete '+nameOf(cat)+' and the media saved with this cat? This cannot be undone.'))return
     try{await api.remove(cat.id);if(c.id===cat.id){for(const key of Object.keys(c))delete c[key];Object.assign(c,api.newCat())}cats=cats.filter(o=>o.id!==cat.id);clearLinks();showTree(null);list();note('Removed '+nameOf(cat)+'.')}
     catch{note('Could not delete this cat.')}
    }))
   card.append(edit,fav,el('p','faAbout',breed(cat)+' · '+temperament(cat)),menu);grid.append(card)
  }
  if(matches.length>limit)more.append(button('Show more cats',()=>{limit+=12;list()}))
 }
 list()
}

function inheritVoice(source,parents,api){
 const first=source.voice||{},second=parents.find(o=>o!==source)?.voice||{}
 return api.safeVoice({pitch:first.pitch,talk:second.talk})
}
