'use strict'
const get=id=>document.getElementById(id)
const dialog=get('inside').parentNode
function showTool(key){
 leaveStudy()
 document.body.classList.toggle('inner',!!key)
 get('start').hidden=!!key
 get('task').hidden=!key
 const box=get('work')
 box.replaceChildren()
 if(key==='budget') editor(box)
 else if(key) study(box,key)
 get('main').focus({preventScroll:true})
 window.scrollTo(0,0)
}
document.querySelectorAll('[data-tool]').forEach(button=>button.onclick=()=>showTool(button.dataset.tool))
get('home').onclick=document.querySelector('.back').onclick=()=>showTool()
get('close').onclick=()=>dialog.close()
function panel(title,html){
 get('title').textContent=title
 get('inside').innerHTML=html
 dialog.showModal()
}
get('privacy').onclick=()=>{
 panel('Privacy & reset','<p>Quick tools keep your entries in this tab. Nothing you type here is sent to a server. Refreshing clears this workspace. Downloaded files and the saved planner are separate.</p><p>The saved planner uses local storage on this device. Avoid identifying details on shared devices.</p><button class="primary" id="clear">Clear this workspace</button>')
 get('clear').onclick=()=>{clearStudy();dialog.close();showTool()}
}
get('display').onclick=()=>{
 panel('Display','<label>Colour<select id="theme"><option value="">Warm paper</option><option value="dark">Night</option><option value="contrast">High contrast</option></select></label><label>Text size<select id="size"><option value="">Standard</option><option value="120%">Large</option><option value="150%">Extra large</option></select></label><label><input type="checkbox" id="simple"> Hide artwork and use plain type</label>')
 const root=document.documentElement
 get('theme').value=['dark','contrast'].find(k=>root.classList.contains(k))||''
 get('size').value=root.style.fontSize
 get('simple').checked=root.classList.contains('quiet')
 get('theme').onchange=get('simple').onchange=get('size').onchange=()=>{
  root.className=get('theme').value
  root.classList.toggle('quiet',get('simple').checked)
  root.style.fontSize=get('size').value
 }
}
