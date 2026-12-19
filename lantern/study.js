// Student workspace. No storage, analytics, or network access.
(() => {
  'use strict';
  let s, timer, root;
  function fresh() {
    return {tasks: [], draft: '', due: '', notes: '', contact: '', profile: '', ask: '',
      brief: '', action: '', product: '', first: '', focus: '', minutes: 10, remaining: 600000};
  }
  s = fresh();
  function pause() {
    if (timer) {
      clearInterval(timer);
      timer = null;
      s.remaining = Math.max(0, s.until - Date.now());
    }
  }
  window.addToNotes=text=>{s.notes=[s.notes,text].filter(Boolean).join('\n\n')};
  window.leaveStudy = () => {pause(); root = null};
  window.clearStudy = () => {
    if (root) root.replaceChildren();
    window.leaveStudy();
    s = fresh();
  };
  function el(parent, tag, text, props) {
    const child = document.createElement(tag);
    if (text != null) child.textContent = text;
    Object.assign(child, props);
    parent.append(child);
    return child;
  }
  function stack(parent, tag = 'div') {
    const box = el(parent, tag);
    box.style.cssText = 'display:grid;gap:1rem;min-width:0;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere';
    return box;
  }
  function row(parent) {
    const box = el(parent, 'div');
    box.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:.45rem';
    return box;
  }
  function btn(box, label, fn, main) {
    const b = el(box, 'button', label, {type:'button', onclick:fn, className:main?'primary':''});
    b.style.cssText = 'min-height:44px;max-width:100%;white-space:normal';
    return b;
  }
  function field(parent, key, name, type='text', rows=3) {
    const label = stack(parent, 'label');
    label.style.gap = '.4rem';
    el(label, 'span', name);
    const f = el(label, type === 'area'?'textarea':'input', null, {value:s[key], autocomplete:'off', spellcheck:false});
    if (type === 'area') f.rows = rows;
    else f.type = type;
    f.style.cssText = 'box-sizing:border-box;min-width:0;width:100%;max-width:100%;min-height:44px;font-size:1rem';
    f.oninput = () => {s[key] = f.value; f.setCustomValidity('')};
    return f;
  }
  function fold(box, name) {
    const d = el(box, 'details');
    el(d, 'summary', name).style.cssText = 'cursor:pointer;padding:.8rem 0';
    return stack(d);
  }
  function say(box) {
    const p = el(box, 'div');
    p.setAttribute('role','status');
    return message => {p.textContent = message};
  }
  function dateLabel(iso) {
    return iso ? ' · Due ' + new Date(iso + 'T12:00:00').toLocaleDateString('en-AU', {day:'numeric',month:'short',year:'numeric'}) : '';
  }
  function plan(box) {
    el(box, 'p', 'Put one thing on the list. You can choose what comes first.');
    const form = stack(box,'form');
    const input = field(form,'draft','What needs doing?');
    input.required = true;
    field(form,'due','Due date (optional)','date');
    btn(form,'Add task',null,true).type = 'submit';
    const announce = say(box);
    const list = stack(box);
    const show = () => {
      list.replaceChildren();
      let top = true;
      const open = s.tasks.filter(t=>!t.done);
      for (const t of [...open,...s.tasks.filter(t=>t.done)]) {
        const card = stack(list);
        card.style.cssText += ';border-top:1px solid var(--line);padding-top:.9rem;gap:.6rem';
        el(card,'strong', (t.done?'Done · ':top?'First · ':'')+t.name+dateLabel(t.due));
        const r = row(card);
        const act = (label, change, msg) => {
          const b = btn(r,label,()=>{
            change();
            show();
            announce(msg);
            const target = list.querySelector('button') || input;
            target.focus();
          });
          b.setAttribute('aria-label', label+' — '+t.name);
        };
        act(t.done?'Restore':'Done',()=>{t.done=!t.done}, t.done?'Task restored.':'Task complete.');
        if (!top && !t.done) act('Do first',()=>{s.tasks = [t,...s.tasks.filter(a=>a!==t)]},'First task changed.');
        act('Remove',()=>{s.tasks = s.tasks.filter(a=>a!==t)},'Task removed.');
        top = false;
      }
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (!input.value.trim()) {input.setCustomValidity('Enter a task.');input.reportValidity();return}
      s.tasks.push({name:input.value.trim(),due:s.due,done:false});
      s.due = s.draft = '';
      form.reset();
      for(const f of form.querySelectorAll('input')) f.value = '';
      show();
      announce('Task added.');
      input.focus();
    };
    show();
  }
  function focus(box) {
    field(box,'focus','One thing to work on (optional)');
    const selection = row(box);
    const clock = el(box,'div');
    clock.style.cssText='font-variant-numeric:tabular-nums;font-size:clamp(2rem,11vw,4.25rem);text-align:center;line-height:1.3';
    clock.setAttribute('role','timer');
    const controls = row(box);
    const run = btn(controls,'Start',()=>{
      if(timer) {pause();announce('Paused.')}
      else {
        if(!s.remaining) s.remaining = s.minutes*60000;
        s.until = Date.now()+s.remaining;
        timer = setInterval(draw,250);
        announce('Timer started.');
      }
      draw();
    },true);
    const reset = minutes => {
      pause(); s.minutes=minutes; s.remaining=minutes*60000;
      draw(); announce(minutes+' minutes ready.');
    };
    btn(controls,'Reset',()=>reset(s.minutes));
    const announce = say(box);
    el(box,'small','Silent timer. Leaving this tool pauses it. Choosing a duration resets it.');
    const choices = [2,5,10,25].map(m=>[m,btn(selection,m+' min',()=>reset(m))]);
    function draw(){
      if(timer) {
        s.remaining = Math.max(0,s.until-Date.now());
        if(!s.remaining) {pause(); announce('Time is up. You can stop here.')}
      }
      const sec=Math.ceil(s.remaining/1000);
      const value = Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
      if(clock.textContent!==value) clock.textContent=value;
      const action=timer?'Pause':!sec?'Start again':s.remaining<s.minutes*60000?'Resume':'Start';
      if(run.textContent!==action) run.textContent=action;
      for(const [m,b] of choices) {
        b.setAttribute('aria-pressed',String(s.minutes===m));
        b.style.textDecoration=s.minutes===m?'underline':'none';
      }
    }
    draw();
  }
  const verbs = {
    analyse:'Break the topic into parts. How do those parts relate?',
    evaluate:'Choose criteria. What does the evidence suggest about strengths and limits?',
    compare:'Choose a shared feature. What is similar and what differs?',
    contrast:'Use the same feature to show how two things differ.',
    discuss:'Consider different positions. Which evidence supports each?',
    explain:'Show how or why something happens.',
    describe:'Identify the main features and give a specific example.',
    reflect:'What happened, what did you learn and what might you do differently?',
    justify:'Give reasons for your choice and support them with evidence.',
    summarise:'Select the main ideas and restate them in your own words.',
    apply:'Use the theory or method to make sense of a specific example.',
    identify:'Name the relevant features or examples.',
    outline:'Set out the main points in a clear order.',
    critique:'Weigh strengths and weaknesses against relevant criteria.'
  };
  function unpack(box) {
    el(box,'p','Start with one instruction from your assessment. Leave out personal details.');
    const brief = field(box,'brief','Instruction (optional)','area');
    const tips = stack(box);
    tips.setAttribute('aria-live','polite');
    function scan() {
      tips.replaceChildren();
      const words = brief.value.toLowerCase().replace(/analyze/g,'analyse').replace(/summarize/g,'summarise').match(/[a-z]+/g)||[];
      const matches = [...new Set(words.filter(w=>Object.hasOwn(verbs,w)))];
      if(!brief.value.trim()) return;
      el(tips,'strong',matches.length?'Possible task words · check against your rubric':'Look for the word that says what to do.');
      matches.forEach(w=>el(tips,'div',w[0].toUpperCase()+w.slice(1)+' — '+verbs[w]));
    }
    brief.addEventListener('input',scan);
    scan();
    field(box,'action','What do you need to do?');
    field(box,'product','What will you hand in?');
    field(box,'first','One small step you could take');
    const add = btn(box,'Add that step to my plan',()=>{
      const name = s.first.trim();
      if(!name) return announce('Enter a small step first.');
      if(s.tasks.some(t=>!t.done && t.name===name)) return announce('Already in your plan.');
      s.tasks.push({name,due:'',done:false});announce('Added to your plan.');
    },true);
    const announce = say(box);
  }
  function notes(box) {
    field(box,'notes','A thought, question or reminder','area',6);
    const more = fold(box,'Support contacts and study preferences');
    field(more,'contact','Who can help and how to reach them','area');
    field(more,'profile','What helps you study?','area');
    btn(box,'Download my notes',()=>download('study-notes.txt',[s.notes.trim(),s.contact.trim(),s.profile.trim()].filter(Boolean).join('\n\n'),announce));
    const announce = say(box);
    el(box,'small','This download includes any contacts and preferences you entered.');
  }
  function download(name,text,announce) {
    if(!text.trim()) return announce('Add something to download first.');
    const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
    const link=el(document.body,'a',null,{href:url,download:name});
    link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
    announce('Download requested. Keep your file somewhere private.');
  }
  function snapshot(box) {
    el(box,'p','Prepare for a conversation with an advisor. Nothing is sent.');
    field(box,'ask','What would you like help with?','area');
    const items = [
      ['Open tasks',s.tasks.filter(t=>!t.done).map(t=>t.name+dateLabel(t.due)).join('\n')],
      ['My assignment plan',[s.action,s.product,s.first].filter(Boolean).join('\n')],
      ['Notes',s.notes],['Study preferences',s.profile]
    ].filter(([,value])=>value.trim());
    if(items.length) el(box,'strong','Include only what you want to share');
    const choices=items.map(([label,value])=>{
      const line=el(box,'label');
      const tick=el(line,'input',null,{type:'checkbox'});
      tick.style.cssText='width:1.25rem;height:1.25rem;min-height:0;margin-right:.5rem;vertical-align:middle;display:inline-block';
      el(line,'span',label);
      return [tick,label,value];
    });
    const preview = stack(box);
    const refresh = ()=>{
      preview.replaceChildren();
      const text = [['My question',s.ask],...choices.filter(([c])=>c.checked).map(([,k,v])=>[k,v])]
        .filter(([,v])=>v.trim()).map(([k,v])=>k+'\n'+v.trim()).join('\n\n');
      if(!text) return;
      el(preview,'strong','Review before downloading');
      el(preview,'div',text).style.whiteSpace='pre-wrap';
      btn(preview,'Download summary',()=>download('advisor-summary.txt',text,announce),true);
    };
    box.addEventListener('input',refresh);
    const announce=say(box);
    refresh();
  }
  const tools = {plan:['My plan',plan],focus:['Focus timer',focus],unpack:['Unpack a task',unpack],notes:['My notes',notes],snapshot:['Advisor summary',snapshot]};
  window.study = (container,tool)=>{
    window.leaveStudy();
    container.replaceChildren();
    root=stack(container);
    root.style.maxWidth='600px';
    root.style.marginInline='auto';
    const [title,render] = tools[tool]||tools.plan;
    el(root,'h1',title,{tabIndex:-1});
    render(root);
    el(root,'small','Kept in this tab until you refresh or close it. Downloaded files stay on your device.');
  };
})();
