;(()=>{
 const key='lantern.landscape.v1'
 const views=[['Blue Mountains','vista'],['Eucalyptus forest','forest'],['Australian coast','coast']]
 function day(d=new Date()){return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
 let firstDay=day(),favourite=null,stored=true,timer
 const choice=get('scene')
 function save(){
  try{localStorage.setItem(key,JSON.stringify({firstDay,favourite}));stored=true}
  catch{stored=false}
 }
 function read(){
  try{
   const p=JSON.parse(localStorage.getItem(key))
   if(Number.isSafeInteger(p?.firstDay)){
    firstDay=p.firstDay
    favourite=[0,1,2].includes(p.favourite)?p.favourite:null
   }else{firstDay=day();favourite=null;save()}
  }catch{stored=false}
 }
 function draw(){
  const [name,file]=views[favourite??((day()-firstDay)%3+3)%3]
  get('vista').style.setProperty('--landscape','url("'+file+'.webp")')
  choice.hidden=false
  choice.textContent=(favourite===null?'':'♥ ')+name
  choice.setAttribute('aria-label','Choose landscape, '+name+(favourite===null?', daily rotation':', favourite locked'))
  if(!get('sceneStatus'))return
  for(const btn of document.querySelectorAll('.scenes button')){
   const i=Number(btn.dataset.view),selected=(favourite??-1)===i
   btn.setAttribute('aria-pressed',String(selected))
   btn.querySelector('small').textContent=i<0?(selected?'Today · '+name:'Resume daily rotation'):(selected?'♥ Favourite locked':'Lock as favourite')
  }
  get('sceneStatus').textContent=(favourite===null?'Daily rotation. ':name+' locked. ')+(stored?'Saved in this browser.':'Storage unavailable. This choice lasts for this visit.')
 }
 choice.onclick=()=>{
  panel('Your landscape','<p>Start in the Blue Mountains, then visit the forest and the coast. Choose one to keep it every day.</p><div class="scenes"><button data-view="-1"><span>Daily rotation<small></small></span></button>'+
    views.map(([name,file],i)=>'<button data-view="'+i+'"><img alt="" src="'+file+'.webp"><span>'+name+'<small></small></span></button>').join('')+
    '</div><p class="muted" id="sceneStatus" role="status"></p><button id="doneScene" class="primary">Done</button>')
  for(const btn of document.querySelectorAll('.scenes button'))btn.onclick=()=>{
   const index=Number(btn.dataset.view)
   favourite=index<0?null:index
   save();draw()
  }
  get('doneScene').onclick=()=>dialog.close()
  draw()
 }
 function refresh(){
  clearTimeout(timer);draw()
  const d=new Date()
  timer=setTimeout(refresh,new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d+100)
 }
 read();refresh()
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){read();refresh()}})
 window.addEventListener('pageshow',()=>{if(stored)read();refresh()})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
})()
