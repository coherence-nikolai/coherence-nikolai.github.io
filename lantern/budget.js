// Proportional word/time allocation. A planning suggestion, never a marking rule.
(function(root){
'use strict'
function divide(total,reserve,weights){
 if(!Number.isInteger(total)||!Number.isInteger(reserve)||total<=0||reserve<0||reserve>=total||!weights.length||weights.some(n=>!Number.isFinite(n)||n<=0))return null
 const available=total-reserve,den=weights.reduce((a,b)=>a+b)
 const exact=weights.map(w=>available*w/den)
 const counts=exact.map(Math.floor),rank=exact.map((x,i)=>[i,x-counts[i]]).sort((a,b)=>b[1]-a[1])
 const left=available-counts.reduce((a,b)=>a+b)
 for(let i=0;i<left;i++)counts[rank[i][0]]++
 return counts
}
function editor(container,init={}){
 const make=(tag,content)=>{const e=document.createElement(tag);e.textContent=content;container.append(e);return e}
 make('h1','Divide the work')
 make('p','Try a starting split for sections of an assignment or blocks of study. Your brief takes priority.')
 const input=(title,key,value,type='number')=>{
  const l=make('label',title),e=document.createElement('input');e.type=type;e.id=key;e.value=value;e.autocomplete='off';e.spellcheck=false;l.append(e);return e
 }
 const line=make('label','Unit'),unit=document.createElement('select');line.append(unit)
 for(const label of ['words','minutes'])unit.add(new Option(label,label))
 const total=input('Total','total',init.total||1500)
 const reserve=input('Keep aside for other work','reserve',init.reserve??0)
 const weights=input('Section weights, separated by commas','weights',(init.weights||[1,1,1]).join(', '),'text')
 make('small','Try 1, 1, 1 for equal sections or 20, 30, 50 for weighted sections. Use only content criteria.')
 const out=make('div','');out.className='allocation';out.setAttribute('aria-live','polite')
 const render=()=>{
  out.replaceChildren()
  const w=weights.value.trim().split(/[, ]+/).map(n=>Number(n.replace(/%$/,'')))
  const a=divide(Number(total.value),Number(reserve.value),w)
  if(!a||w.length>12||w.some(x=>x>1000000)||Number(total.value)>1000000||!reserve.value){
    out.textContent='Use whole numbers for the total and reserve. Leave some to divide between 1–12 positive weights.';return
  }
  a.forEach((n,i)=>{const row=document.createElement('p');row.textContent='Section '+(i+1)+' · '+n+' '+unit.value;out.append(row)})
  const end=document.createElement('b');end.textContent=reserve.value+' held back · '+total.value+' '+unit.value+' in total';out.append(end)
 }
 for(const e of [unit,total,reserve,weights])e.oninput=render
 render()
 const save=make('button','Add this split to notes');save.className='primary'
 save.onclick=()=>{if(out.lastElementChild){root.addToNotes(out.innerText);save.textContent='Added to notes';save.disabled=true}}
 container.addEventListener('input',()=>{save.textContent='Add this split to notes';save.disabled=false})
}
root.editor=editor
})(globalThis)
