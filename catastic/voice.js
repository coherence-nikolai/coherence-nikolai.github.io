// Catastic Voice Studio — all sounds are synthesised here or supplied by the owner.
// Recordings are normalised to six seconds or less of 16 kHz mono PCM.
const rate=16000, limit=6, maxClips=5, tau=Math.PI*2
const names=['Gentle meow','Kitten squeak','Deep meow','Affectionate','Raspy','Siamese call','Chirpy trill','Grumpy','Dramatic','Sleepy','Excited','Questioning','Silent','Starlight','Alien','Soft purr','Deep purr','Chatter','Snore','Yawn','Crunch','Lapping','Play squeak','Trill']
const events={
 meow:['Signature meow',0],feed:['Snack time',10],brush:['Brush fur',15],play:['Play',22],
 nap:['Moon nap',18],hunt:['Sticker hunt',17],cuddle:['Cuddle',23],tap:['Nose tap',1],
 bird:['Bird watching',17],wake:['Wake up',9],greet:['Greeting',3],stroke:['Stroke head',15]
}
const specs={
 pitch:['Pitch',0,-12,12,' st'],talk:['Talkativeness',36,0,100,'%'],volume:['Voice volume',65,0,100,'%'],
 duration:['Duration',100,60,160,'%'],speed:['Speed',100,60,150,'%'],texture:['Rasp',10,0,100,'%'],
 resonance:['Resonance',31,0,100,'%'],purr:['Purr strength',70,0,100,'%'],
 music:['Music',0,0,100,'%'],ambient:['Ambience',0,0,100,'%'],effects:['Effects',35,0,100,'%']
}
const moods=['Natural','Affectionate','Curious','Shy','Playful']
const clamp=(v,min,max,fallback=min)=>Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback
const clean=(v,d)=>typeof v==='string'?v.replace(/[<>\x00-\x1f]/g,'').trim().slice(0,32)||d:d
const esc=v=>v.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const wavPrefix='data:audio/wav;base64,'
const tau16=n=>Math.round(clamp(n,-1,1)*32767)
function wav(samples){
 const bytes=new Uint8Array(44+samples.length*2),dv=new DataView(bytes.buffer)
 function tag(i,s){for(let k=0;k<s.length;k++)bytes[i+k]=s.charCodeAt(k)}
 tag(0,'RIFF');tag(8,'WAVEfmt ');tag(36,'data')
 for(const [at,n] of [[4,bytes.length-8],[16,16],[24,rate],[28,rate*2],[40,bytes.length-44]])dv.setUint32(at,n,true)
 for(const [at,n] of [[20,1],[22,1],[32,2],[34,16]])dv.setUint16(at,n,true)
 for(let i=0;i<samples.length;i++)dv.setInt16(44+2*i,tau16(samples[i]),true)
 let raw=''
 for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
 return wavPrefix+btoa(raw)
}
function readPCM(data){
 if(typeof data!=='string'||!data.startsWith(wavPrefix)||data.length>256100)return null
 try{
  const raw=atob(data.slice(wavPrefix.length))
  if(raw.length<1644||raw.length>rate*limit*2+44||raw.length%2||raw.slice(0,4)!=='RIFF'||raw.slice(8,16)!=='WAVEfmt '||raw.slice(36,40)!=='data')return null
  const dv=new DataView(Uint8Array.from(raw,s=>s.charCodeAt(0)).buffer)
  if(dv.getUint32(24,true)!==rate||dv.getUint16(22,true)!==1||dv.getUint16(34,true)!==16||dv.getUint16(20,true)!==1)return null
  const mono=new Float32Array((raw.length-44)/2)
  for(let i=0;i<mono.length;i++)mono[i]=dv.getInt16(44+2*i,true)/32768
  return mono
 }catch{return null}
}
function settings(src,clips){
 const v={sounds:{}}
 for(const [k,[,d,min,max]] of Object.entries(specs))v[k]=Math.round(clamp(src?.[k],min,max,d))
 for(const [ev,[,fallback]] of Object.entries(events)){
  const id=src?.sounds?.[ev]
  v.sounds[ev]=clips.some(a=>a.id===id)?id:Math.round(clamp(id,0,names.length-1,fallback))
 }
 v.emotion=moods.includes(src?.emotion)?src.emotion:moods[0]
 v.quiet=src?.quiet===true
 return v
}
export function safeVoice(source){
 const clips=[]
 if(Array.isArray(source?.clips))for(const file of source.clips.slice(0,maxClips)){
  if(typeof file?.id!=='string'||!/^clip[0-9a-z]{1,24}$/.test(file.id)||clips.some(a=>a.id===file.id))continue
  const samples=readPCM(file.data)
  if(!samples)continue
  const start=Math.round(clamp(file.start,0,94,0))
  clips.push({id:file.id,name:clean(file.name,'My sound'),data:file.data,start,end:Math.round(clamp(file.end,start+6,100,100)),reduce:file.reduce===true})
 }
 const presets=Array.isArray(source?.presets)?source.presets.slice(0,8).map(p=>({...settings(p,clips),name:clean(p?.name,'Voice')})):[]
 return {...settings(source,clips),clips,presets}
}
// Sine harmonics through moving vocal formants with frequency vibrato and a soft noise bed.
const calls=[
 [430,.88,.38,-.42],[840,.28,.49,-.2],[245,1.05,.27,-.32],[535,.9,.34,-.15],[340,.9,.43,-.4],
 [580,1.24,.53,-.4],[590,.47,.28,.38],[264,.76,.1,-.39],[465,1.8,.67,-.62],[350,1.2,.19,-.54],
 [660,.63,.46,.2],[410,.73,.14,.67],[0,.2,0,0],[570,1,.56,.6],[300,.88,.5,.35],[27,2.1],[22,2.2],
 [620,.82],[95,1.6],[275,1.8,.81,-.36],[105,.7],[740,.8],[920,.23,.45,-.2],[540,.59,.47,.18]]
function synth(id,v,live){
 const [base,len,rise=0,fall=0]=calls[id]
 const variation=live ? .98+Math.random()*.045 : 1
 const mood=moods.indexOf(v.emotion)
 const dur=len*v.duration/100*variation
 const samples=new Float32Array(Math.round(dur*rate))
 let phase=0,breath=0,seed=46
 if(id===12)return samples
 for(let i=0;i<samples.length;i++){
  const t=i/rate,u=t/dur,arc=Math.sin(Math.PI*u)
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  const noise=seed/2147483648-1
  breath=.81*breath+.19*noise
  const flutter=Math.sin(tau*(id===6||id===23?18:6)*t)
  const pitch=base*variation*[1,1.06,1.14,.93,1.17][mood]*
   (1+rise*arc+fall*u+.023*flutter+(mood===2?.35*u*u:0)+(id===14?.27*Math.sin(52*t):0))
  phase+=tau*pitch/rate
  let value=0
  if(id===15||id===16){
   const pulse=(.5+.5*Math.sin(phase))**3
   value=v.purr/100*(.66+.23*Math.sin(5*t))*(pulse*(breath+Math.sin(phase*4)*.44)+.12*Math.sin(phase*5))
  }else if(id===17)value=(.6*Math.sin(phase)+.35*noise)*Math.max(0,Math.sin(t*78))**4
  else if(id===18)value=(.5+.4*Math.sin(t*4))*(.16*Math.sin(phase)+breath)*(.68+.3*Math.cos(t*93))
  else if(id===20)value=noise*Math.exp(-19*(t%.18))*.7
  else if(id===21)value=Math.sin(phase*(1+.0004*Math.sin(t*36)))*Math.max(0,Math.sin(t*31))**7*.55
  else {
   const open=Math.sin(Math.PI*u**.76)**1.6
   const f1=360+540*open,f2=2350-1170*u
   for(let h=1;h<=Math.min(10,7300/pitch);h++){
    const f=h*pitch
    const a=(h===1?.38:.08/h)+.4*Math.exp(-(((f-f1)/390)**2))+.2*Math.exp(-(((f-f2)/550)**2))
    value+=a*Math.sin(phase*h)
   }
   if(id===4||id===7)value=.8*value+.31*breath+.13*Math.sin(.49*phase)
   if(id===6||id===23)value*=.68+.32*flutter
   if(id===10)value*=.72+.28*Math.cos(t*20)
   if(id===13)value+=.23*Math.sin(phase*1.5)
  }
  samples[i]=value*arc**.54*(mood===3?.65:1)
 }
 return samples
}
function sound(v,event,live=false){
 const id=v.sounds[event],clip=v.clips.find(f=>f.id===id)
 if(!clip)return synth(id,v,live)
 const src=readPCM(clip.data)
 if(!src)return new Float32Array(1)
 const cut=src.slice(Math.floor(src.length*clip.start/100),Math.floor(src.length*clip.end/100))
 if(clip.reduce){
  let level=0
  for(let j=0;j<cut.length;j++){level=Math.max(level*.997,Math.abs(cut[j]));cut[j]*=Math.min(1,level/.028)}
 }
 if(v.duration===100)return cut
 // Windowed overlap-add keeps clip pitch steady while stretching.
 const output=new Float32Array(Math.round(cut.length*v.duration/100)),hop=Math.min(500,Math.floor(cut.length/4))
 for(let j=-hop;j<output.length;j+=hop){
  const start=Math.max(0,Math.min(cut.length-2*hop,Math.round(j*100/v.duration)))
  for(let k=0;k<2*hop;k++)if(j+k>=0&&j+k<output.length)output[j+k]+=cut[start+k]*(.5-.5*Math.cos(Math.PI*k/hop))
 }
 return output
}
let ac,active,recorder,mic,timer,session=0,capture=0,playNo=0,recording=false
let muted=false
try{muted=localStorage.getItem('catastic-muted')==='1'}catch{}
export function isMuted(){return muted}
function silence(){
 ++playNo
 if(active){try{active.stop()}catch{}active=null}
}
export function toggleMute(){
 muted=!muted
 try{localStorage.setItem('catastic-muted',muted?'1':'0')}catch{}
 if(muted)silence()
 window.dispatchEvent(new CustomEvent('catasticmute',{detail:muted}))
 return muted
}
function audio(){
 const AC=window.AudioContext||window.webkitAudioContext
 if(!ac||ac.state==='closed')ac=new AC()
 if(ac.state!=='running')ac.resume().catch(()=>{})
 return ac
}
function finishRecording(){
 clearTimeout(timer)
 if(recorder?.state==='recording')recorder.stop()
 mic?.getTracks().forEach(t=>t.stop());mic=null;recording=false
}
export function stopVoice(){
 session++;capture++;silence();finishRecording();recorder=null
}
function announce(s){
 const msg=document.querySelector('#vStudio [role=status]')
 if(msg)msg.textContent=s
}
export function playCat(c,event='meow',preview=false){
 if(muted||recording){announce(muted?'Sound is muted. Turn sound on to listen.':'Stop recording first.');return}
 if(!Object.hasOwn(events,event))event='meow'
 silence()
 try{
  const context=audio(),v=safeVoice(c.voice)
  if(v.sounds[event]===12){announce('Silent meow selected.');return}
  if(!preview&&['greet','stroke'].includes(event)&&Math.random()*100>v.talk)return
  const samples=sound(v,event,!preview)
  const ratio=(2**(v.pitch/12))*v.speed/100
  const repeats=!preview&&v.talk>70&&samples.length<rate&&Math.random()<v.talk/100?2:1
  const stride=samples.length+rate*.14
  const n=Math.round((samples.length+(repeats-1)*stride)/ratio)
  const result=context.createBuffer(1,n,rate),out=result.getChannelData(0)
  let prev=0,peak=.0001,bed=0
  for(let i=0;i<n;i++){
   const pos=i*ratio%stride,j=Math.floor(pos),t=i/rate
   const s=(samples[j]||0)*(1-pos+j)+(samples[j+1]||0)*(pos-j)
   const envelope=Math.min(1,pos/240,(samples.length-pos)/360)
   let raw=s*Math.max(0,envelope)*(1+v.texture/240*Math.sin(289*t))
   raw+=v.resonance/225*prev;prev=raw
   if(v.texture)raw=Math.tanh(raw*(1+v.texture/80))
   out[i]=raw;peak=Math.max(peak,Math.abs(raw))
  }
  const power=Math.min(2,.57/peak)*v.volume/100
  for(let i=0;i<n;i++){
   const t=i/rate,gate=Math.min(1,i/450,(n-i)/680)
   bed=bed*.99+.01*(Math.random()*2-1)
   let s=out[i]*power
   if(!preview&&!v.quiet){
    s+=v.music*.00045*(Math.sin(tau*220*t)+Math.sin(tau*330*t))*Math.exp(-t)
    s+=v.ambient*.005*bed
    if(['play','hunt','feed'].includes(event))s+=v.effects*.0015*Math.exp(-9*t)*Math.sin(tau*(700+130*t)*t)
   }
   out[i]=s*gate*(v.quiet ? .31 : 1)
  }
  const source=context.createBufferSource()
  source.buffer=result;source.connect(context.destination);active=source
  const key=playNo
  source.onended=()=>{source.disconnect();if(key===playNo)active=null}
  source.start()
  window.dispatchEvent(new CustomEvent('catasticsound',{detail:{event,duration:n/rate}}))
  announce(v.volume===0?'Voice volume is set to zero.':context.state==='running'?'':'If silent, check media volume and tap Play again.')
 }catch{announce('Could not play audio. Try tapping Play again.')}
}
if(typeof window!=='undefined'){
 window.addEventListener('pagehide',stopVoice)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){capture++;silence();if(recording)finishRecording()}})
}

let selected='meow',pane='Tune',lastOwner
function option(val,title,choice){return '<option value="'+val+'"'+(choice===val?' selected':'')+'>'+esc(title)+'</option>'}
function button(key,label,pressed){return '<button type="button" data-voice="'+key+'"'+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+label+'</button>'}
function range(key,title,value,min,max,suffix='%'){
 return '<label class="vRange">'+title+'<input type="range" data-v="'+key+'" min="'+min+'" max="'+max+'" value="'+value+'"><output>'+value+suffix+'</output></label>'
}
function sliders(v,keys){
 return keys.map(k=>{const [name,,lo,hi,s]=specs[k];return range(k,name,v[k],lo,hi,s)}).join('')
}
function clipNow(v){return v.clips.find(file=>file.id===v.sounds[selected])}
function content(v){
 const id=v.sounds[selected],clip=clipNow(v)
 const options=names.map((name,i)=>option(i,name,id)).join('')
 const recordings=v.clips.map(file=>option(file.id,file.name,id)).join('')
 const pick='<label>When<select data-v="event">'+Object.entries(events).map(([key,[name]])=>option(key,name,selected)).join('')+'</select></label>'+
 '<label>Sound<select data-v="sound">'+(recordings?'<optgroup label="My clips">'+recordings+'</optgroup>':'')+'<optgroup label="Synthesised">'+options+'</optgroup></select></label>'
 const nav=['Tune','My clips','Mix'].map(k=>button(k,k,pane===k)).join('')
 let body=''
 if(pane==='Tune'){
  body=sliders(v,['pitch','talk'])+'<details><summary>Voice details</summary><label>Character<select data-v="emotion">'+moods.map(m=>option(m,m,v.emotion)).join('')+'</select></label>'+
   sliders(v,['duration','speed','texture','resonance','purr'])+'<small>Character shapes synthesised calls. Speed changes both length and pitch. Purr strength affects purring.</small></details>'+
   '<details><summary>Voice presets</summary><div class="vFlex"><input aria-label="Preset name" placeholder="Name this voice" maxlength="32" data-v="preset">'+button('save','Save preset')+'</div>'+
   v.presets.map((p,i)=>'<div class="vFlex">'+button('load'+i,esc(p.name))+button('remove'+i,'Remove')+'</div>').join('')+'</details>'
 }else if(pane==='My clips'){
  body='<div class="vFlex">'+button('mic','Record meow')+'<label class="vFile">Import audio<input type="file" accept="audio/*,.m4a,.mp3,.wav" data-v="file"></label></div>'+
   '<small>Up to 5 clips per cat. First 6 seconds, max 8 MB. Clips stay here unless you export a collection.</small>'+
   (clip?'<label>Clip name<input data-v="rename" maxlength="32" value="'+esc(clip.name)+'"></label>'+
   range('start','Start',clip.start,0,94)+range('end','End',clip.end,6,100)+
   '<div class="vFlex">'+button('reduce','Reduce noise',clip.reduce)+button('delete','Delete clip')+'</div>':'')+
   v.clips.map(file=>button(file.id,esc(file.name),file===clip)).join(' ')
 }else{
  body=button('quiet','Quiet mode',v.quiet)+sliders(v,['volume','music','ambient','effects'])+
    '<small>Music and ambience add a soft backing to calls. Effects accompany feeding, play and hunting. Quiet mode lowers calls and silences backing sounds.</small>'
 }
 return '<div class="vTop"><h2>Voice Studio</h2>'+button('stop','Stop')+'</div><div class="vNav">'+nav+'</div>'+
  '<div class="vPick">'+pick+'</div><div class="vDeck"><div class="vFlex">'+button('play','▶  Play')+'<b>'+esc(clip?.name||names[id])+'</b><span data-length></span></div>'+
  '<canvas width="680" height="108" aria-label="Voice waveform"></canvas></div>'+body+
  '<div role="status" aria-live="polite"></div><small>Sound choices follow this cat. Save it in your gallery to keep them.</small>'
}
export function voicePanel(c){
 if(lastOwner!==c){pane='Tune';selected='meow';lastOwner=c}
 c.voice=safeVoice(c.voice)
 return '<div id="vStudio">'+content(c.voice)+'</div>'
}
function draw(root,v){
 const mono=sound(v,selected)
 const canvas=root.querySelector('canvas'),g=canvas.getContext('2d')
 root.querySelector('[data-length]').textContent=(mono.length/rate/2**(v.pitch/12)*100/v.speed).toFixed(1)+'s'
 g.clearRect(0,0,680,108);g.lineCap='round';g.lineWidth=5
 let peaks=[],max=.03
 for(let i=0;i<85;i++){
  let val=0
  for(let k=Math.floor(i*mono.length/85);k<(i+1)*mono.length/85;k++)val=Math.max(val,Math.abs(mono[k]))
  peaks.push(val);max=Math.max(max,val)
 }
 peaks.forEach((p,i)=>{
  const h=1+44*p/max
  g.strokeStyle=i%5===0?'#ff9377':'#ffcbab'
  g.beginPath();g.moveTo(i*8+4,54-h);g.lineTo(i*8+4,54+h);g.stroke()
 })
}
async function convert(file,context){
 if(!file.size||file.size>8*1024*1024)throw Error('size')
 const buf=await context.decodeAudioData(await file.arrayBuffer())
 const n=Math.floor(Math.min(buf.duration,limit)*rate)
 if(n<800)throw Error('short')
 const pcm=new Float32Array(n)
 for(let channel=0;channel<Math.min(buf.numberOfChannels,2);channel++){
  const src=buf.getChannelData(channel)
  for(let i=0;i<n;i++){
   const first=Math.floor(i*buf.sampleRate/rate),last=Math.max(first+1,Math.floor((i+1)*buf.sampleRate/rate))
   let s=0
   for(let j=first;j<last;j++)s+=src[j]||0
   pcm[i]+=s/(last-first)/Math.min(buf.numberOfChannels,2)
  }
 }
 return wav(pcm)
}
export function bindVoice(c,onChange=()=>{}){
 const root=document.querySelector('#vStudio')
 if(!root)return
 const key=++session
 const v=c.voice
 let pending=false
 const valid=()=>root.isConnected&&key===session
 const render=(msg='')=>{
  root.innerHTML=content(v)
  draw(root,v)
  if(msg)announce(msg)
 }
 const changed=(msg='')=>{onChange();render(msg)}
 draw(root,v)
 async function ingest(file,context){
  pending=true
  const req=++capture
  announce('Preparing your clip…')
  try{
   const data=await convert(file,context)
   if(!valid()||req!==capture)return
   const clip={id:'clip'+Date.now().toString(36),name:clean(file.name?.replace(/\.[^.]+$/,''),'My meow '+(v.clips.length+1)),data,start:0,end:100,reduce:true}
   v.clips.push(clip);v.sounds[selected]=clip.id
   changed('Clip added to '+events[selected][0]+'. Tap Play to listen.')
  }catch{if(valid()&&req===capture)announce('Could not read that audio. Try a short WAV, MP3 or M4A under 8 MB.')}
  finally{pending=false}
 }
 async function record(){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return announce('Recording is unavailable here. Import audio instead.')
  pending=true
  const req=++capture
  try{
   const context=audio()
   const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})
   if(!valid()||!pending||req!==capture||document.hidden){stream.getTracks().forEach(t=>t.stop());return}
   mic=stream
   const r=recorder=new MediaRecorder(stream),chunks=[]
   r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   r.onerror=()=>{if(!valid()||req!==capture)return;capture++;finishRecording();render();announce('Recording stopped. Try importing audio.')}
   r.onstop=()=>{
    if(!valid())return
    if(req!==capture){render();return}
    if(recording)finishRecording()
    render()
    ingest(new Blob(chunks,{type:r.mimeType}),context)
   }
   r.start();recording=true
   root.querySelector('[data-voice="mic"]').textContent='Finish'
   announce('Recording… tap Finish or wait 6 seconds.')
   timer=setTimeout(finishRecording,limit*1000)
  }catch{if(valid()&&req===capture){finishRecording();announce('Microphone unavailable. Check permissions or import a clip.')}}
  finally{pending=false}
 }
 root.addEventListener('input',e=>{
  const k=e.target.dataset.v,t=e.target
  if(!k||pending||recording)return
  if(k==='rename'){clipNow(v).name=clean(t.value,'My sound');onChange();return}
  if(t.type!=='range')return
  const clip=clipNow(v)
  let val=+t.value
  if(k==='start'||k==='end'){
   val=k==='start'?Math.min(val,clip.end-6):Math.max(val,clip.start+6)
   clip[k]=val;t.value=val
  }else v[k]=val
  t.nextElementSibling.textContent=val+(specs[k]?.[4]||'%')
  if(['pitch','duration','speed','start','end'].includes(k))draw(root,v)
 })
 root.addEventListener('change',e=>{
  const k=e.target.dataset.v,t=e.target
  if(!k||pending||recording)return
  if(k==='file'&&t.files.length){
   if(v.clips.length>=maxClips)return announce('Delete a clip before adding another.')
   silence();ingest(t.files[0],audio());t.value='';return
  }
  if(k==='event'){silence();selected=t.value;render();return}
  if(k==='sound'){silence();v.sounds[selected]=t.value.startsWith('clip')?t.value:Number(t.value);changed();return}
  if(k==='emotion')v.emotion=t.value
  if(k==='rename'){root.querySelector('.vDeck b').textContent=clipNow(v).name;root.querySelector('[data-voice="'+clipNow(v).id+'"]').textContent=clipNow(v).name}
  if(k!=='preset')onChange()
 })
 root.addEventListener('click',e=>{
  const k=e.target.closest('[data-voice]')?.dataset.voice
  if(!k)return
  if(k==='stop'||(k==='mic'&&recording)){if(pending)capture++;silence();finishRecording();announce('Stopped');return}
  if(pending||recording)return
  if(k==='play'){playCat(c,selected,pane!=='Mix');return}
  silence()
  if(['Tune','My clips','Mix'].includes(k)){pane=k;render();return}
  if(k==='mic'){if(v.clips.length>=maxClips)return announce('Delete a clip before adding another.');record();return}
  if(k==='save'){
   if(v.presets.length>=8)return announce('Remove a preset before adding another.')
   v.presets.push({...settings(v,v.clips),name:clean(root.querySelector('[data-v=preset]').value,'Voice '+(v.presets.length+1))})
  }
  if(k.startsWith('load'))Object.assign(v,settings(v.presets[Number(k.slice(4))],v.clips))
  if(k.startsWith('remove'))v.presets.splice(Number(k.slice(6)),1)
  if(k.startsWith('clip'))v.sounds[selected]=k
  if(k==='quiet')v.quiet=!v.quiet
  if(k==='reduce')clipNow(v).reduce=!clipNow(v).reduce
  if(k==='delete'){
   const file=clipNow(v)
   if(!confirm('Delete this clip from this cat and its voice presets?'))return
   v.clips=v.clips.filter(a=>a!==file)
   for(const voice of [v,...v.presets])voice.sounds=settings(voice,v.clips).sounds
  }
  changed(k==='save'?'Preset saved.':'')
 })
}
