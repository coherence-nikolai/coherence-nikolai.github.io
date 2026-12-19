function workshop() {
  document.getElementById('paper').innerHTML=''
  const prompts = [
    ['Welcome', 'What helps you take part?', 'You can listen, draw, jot down ideas or pass. Keep personal details private. This screen collects no responses.'],
    ['Strengths', 'When does learning feel easier?', 'Think of a moment when something clicked. Was it a clear example, a topic you loved or a chance to try it yourself?'],
    ['Surroundings', 'What would you change in this room?', 'Imagine you could adjust the light, sound, seating or pace. Choose one change that might make it easier to think.'],
    ['Getting started', 'An assignment is due next week. What might help someone begin?', 'Try a few possibilities together. Read the question aloud, open a blank page or work alongside a friend.'],
    ['Switching tasks', 'How could you make it easier to come back after a break?', 'Imagine leaving a clue for your future self. What would you write, draw or leave open?'],
    ['Support', 'How could someone offer help without taking over?', 'Try finishing this sentence for an imaginary student. “When I get stuck, it helps if you…”'],
    ['Takeaway', 'What is one small experiment you could try this week?', 'Choose a time and place. Jot it down privately if you like. What would tell you it helped?']
  ];
  const app = document.getElementById('app');
  app.innerHTML = `<section id="pw-room" aria-label="Facilitator mode">
    <style>
      #pw-room{display:flex;flex-direction:column;gap:clamp(20px,4vh,50px);padding:clamp(16px,3vw,44px);margin:auto;width:100%;max-width:1120px;min-height:84svh;box-sizing:border-box;background:#102725;color:#fff8e8;font:400 17px/1.5 system-ui,sans-serif;border-radius:20px}
      #pw-room .pw-row{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
      #pw-room button{font:600 16px/1.25 system-ui,sans-serif;cursor:pointer;min-height:48px;padding:12px 18px;width:auto;color:#ecfff6;background:transparent;border:1px solid #779f97;border-radius:28px}
      #pw-room button:focus-visible{outline:3px solid #ffc4a2;outline-offset:4px}
      #pw-room button:disabled{opacity:.45;cursor:default}
      #pw-room .pw-next{background:#adedd1;color:#102725;border-color:transparent}
      #pw-room .pw-main{margin:auto 0;text-align:left;max-width:920px}
      #pw-room h1{color:#fff8e8;font:400 clamp(32px,5.1vw,66px)/1.13 Georgia,serif;letter-spacing:-.025em;margin:16px 0;overflow-wrap:break-word}
      #pw-room p{font:400 clamp(18px,2.1vw,28px)/1.45 system-ui,sans-serif;color:#d5e7e0;max-width:55ch;margin:0}
      #pw-room .pw-label{color:#adebd2;letter-spacing:.07em;font-size:14px;font-weight:600;text-transform:uppercase}
      #pw-room .pw-time{font-variant-numeric:tabular-nums;font-size:21px;margin-right:auto}
      #pw-room .pw-timer{border-top:1px solid #49645e;padding-top:18px}
      #pw-room .pw-timer button{padding:10px 14px}
    </style>
    <div class="pw-row"><span class="pw-label">Workshop · No responses recorded</span><button class="pw-exit">Exit workshop</button></div>
    <div class="pw-main">
      <div class="pw-label pw-count"></div>
      <h1 tabindex="-1" aria-describedby="pw-guide"></h1>
      <p id="pw-guide"></p>
    </div>
    <div class="pw-row pw-timer">
      <span class="pw-time" role="timer" aria-label="Reflection time remaining">1:00</span>
      <button class="pw-start">Start 1 min</button><button class="pw-reset">Reset</button>
    </div>
    <div class="pw-row"><button class="pw-prev">Previous</button><button class="pw-next"></button></div>
    <span class="pw-status" role="status" style="position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden"></span>
  </section>`;
  const room = app.querySelector('#pw-room');
  const get = selector => room.querySelector(selector);
  let page = 0, timer = null, remaining = 60000, end = 0;
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  function clock() {
    const seconds = Math.ceil(remaining / 1000);
    get('.pw-time').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0');
  }
  function reset() {
    stop();
    remaining = 60000;
    clock();
    get('.pw-status').textContent = '';
    get('.pw-start').textContent = 'Start 1 min';
  }
  function tick() {
    if (!room.isConnected) return stop();
    remaining = Math.max(0, end - Date.now());
    clock();
    if (!remaining) {
      stop();
      get('.pw-time').textContent = 'Time’s up';
      get('.pw-status').textContent = 'Reflection time has ended.';
      get('.pw-start').textContent = 'Restart';
    }
  }
  get('.pw-start').onclick = () => {
    if (timer !== null) {
      tick();
      stop();
      if (remaining) get('.pw-start').textContent = 'Resume';
      return;
    }
    if (!remaining) reset();
    end = Date.now() + remaining;
    get('.pw-start').textContent = 'Pause';
    timer = setInterval(tick, 200);
  };
  function exitWorkshop() {
    stop();
    room.innerHTML = `<div class="pw-main"><h1 tabindex="-1" aria-describedby="pw-end">Workshop ended</h1>
      <p id="pw-end">Stop sharing your screen before returning to your personal space.</p></div>
      <div class="pw-row"><button class="pw-repeat">Restart workshop</button>
      <button class="pw-home">Return to personal space</button></div>`;
    get('.pw-repeat').onclick = workshop;
    get('.pw-home').onclick = () => {
      if (workshopCopyChanged) location.reload()
      else go('home')
    };
    get('h1').focus();

  }
  function show(i) {
    reset();
    page = i;
    const [theme,title,guide] = prompts[i];
    get('.pw-count').textContent = (i+1) + ' / ' + prompts.length + '  ·  ' + theme;
    get('h1').textContent = title;
    get('p').textContent = guide;
    get('.pw-prev').disabled = i === 0;
    get('.pw-next').textContent = i === prompts.length-1 ? 'Finish' : 'Next →';
    get('h1').focus({preventScroll:true});
    window.scrollTo(0,0);
  }
  get('.pw-exit').onclick = exitWorkshop;
  get('.pw-prev').onclick = () => show(Math.max(0,page-1));
  get('.pw-next').onclick = () => page === prompts.length-1 ? exitWorkshop() : show(page+1);
  get('.pw-reset').onclick = reset;
  show(0);
}
