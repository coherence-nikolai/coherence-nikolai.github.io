const landscapes = [
 ['Blue Mountains','mountains','#194378'],
 ['Eucalyptus forest','forest','#205e37'],
 ['Australian coast','coast','#006563']
]
const sceneryKey='mosaic.landscape.v1'
function localDay(d=new Date()){
 return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000
}
function dailyScene(day,first){return ((day-first)%3+3)%3}
let firstDay=localDay(),favourite=null,sceneStored=true
function saveScene(){
 try{localStorage.setItem(sceneryKey,JSON.stringify({firstDay,favourite}));sceneStored=true}
 catch{sceneStored=false}
}
function loadScene(){
 try{
  const pref=JSON.parse(localStorage.getItem(sceneryKey))
  if(Number.isSafeInteger(pref?.firstDay)){
   firstDay=pref.firstDay
   favourite=[0,1,2].includes(pref.favourite)?pref.favourite:null
  }else saveScene()
 }catch{sceneStored=false}
}
loadScene()
function currentScene(){return favourite??dailyScene(localDay(),firstDay)}
function refreshScene(){
 const el=document.getElementById('vista')
 if(!el)return
 const [name,file,tint]=landscapes[currentScene()]
 el.style.setProperty('--tint',tint)
 el.style.setProperty('--view','url("/mosaic/'+file+'.webp")')
 const control=document.getElementById('landscapeChoice')
 control.textContent=(favourite===null?'': '♥  ')+name+'  ⌄'
 control.setAttribute('aria-label','Choose landscape, '+name+(favourite===null?', daily rotation':', favourite locked'))
}
function chooseLandscape(){
 const panel=sheet('preferences scenes','<h2 id="sheet-title">Your landscape</h2><p>Choose a favourite to keep it on screen, or let the view change each day.</p>'+
 '<button aria-pressed="'+(favourite===null)+'" data-index="-1">Daily rotation<small>Blue Mountains → forest → coast</small></button>'+
 landscapes.map(([name,file],i)=>'<button data-index="'+i+'" aria-pressed="'+(favourite===i)+'"><img alt="" src="/mosaic/'+file+'.webp">'+name+'<small>'+(i===favourite?'Favourite locked':'Lock as favourite')+'</small></button>').join('')+
 '<p class="small" role="status"></p><button class="cta" onclick="this.closest(\'dialog\').close()">Done</button>')
 const status=()=>panel.querySelector('[role=status]').textContent=sceneStored?'This browser remembers the rotation start day and favourite separately from journal saving.':'Browser storage unavailable. This choice lasts for this visit.'
 status()
 const options=panel.querySelectorAll('[data-index]')
 options.forEach(button=>button.onclick=()=>{
  const index=Number(button.dataset.index)
  favourite=index<0?null:index
  saveScene();refreshScene();status()
  options.forEach(b=>{
   b.setAttribute('aria-pressed',b===button)
   if(b.dataset.index!=='-1')b.querySelector('small').textContent=b===button?'Favourite locked':'Lock as favourite'
  })
 })
}
function scheduleLandscape(){
 const d=new Date()
 setTimeout(()=>{refreshScene();scheduleLandscape()},new Date(d.getFullYear(),d.getMonth(),d.getDate()+1)-d+200)
}
scheduleLandscape()
window.addEventListener('pageshow',refreshScene)
window.addEventListener('storage',e=>{if(e.key===sceneryKey&&e.newValue){loadScene();refreshScene()}})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshScene()})
function landscapeHome(){
 const full=done().length===areas.length
 return `<div id="vista">
 <div class="artwork"><h1>Mosaic</h1><p>Understand yourself at<br>your own pace.</p>
 <button id="landscapeChoice" aria-haspopup="dialog" onclick="chooseLandscape()">Choose landscape</button></div>
 <div class="vistaMenu">
 ${btn((full?'Revisit my topics':'Explore myself')+' '+icon('arrow'),full?"go('map')":"start()",'exploreVista')}
 ${btn('<span class="tiles" aria-hidden="true"></span>My mosaic'+icon('next'),"go('map')",'vistaLink')}
 ${btn(icon('log')+'Journal'+icon('next'),"go('log')",'vistaLink')}
 </div></div>`
}
