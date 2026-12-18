function suggestSteps(task) {
  const t = String(task || '').toLowerCase().replace(/[’‘]/g, "'").replace(/[-–—\s]+/g, ' ').trim();
  if (!t) return {ideas:[]};
  const steps = {
    inbox: ['Open your inbox.', 'Find the message you want to read.', 'Read just the subject line.'],
    reply: ['Open the message you need to answer.', 'Highlight the one question you need to answer.', 'Type a rough reply in your notes. Leave it unsent.'],
    email: ['Open a new email and leave the recipient blank.', 'Type just the subject line.', 'In your notes, finish “I’m writing because…”'],
    extension: ['Find the due date for this task.', 'Write down the new date you want to request.', 'Draft “Could I please request an extension until…”'],
    call: ['Look up the number. No need to dial yet.', 'Write your opening line for the call.', 'Jot down the one thing you want to ask.'],
    book: ['Find the booking page or phone number.', 'Find one free time in your calendar.', 'Write down the day that would suit you best.'],
    brief: ['Find the sentence that says what to submit.', 'Circle the first instruction word in the question.', 'Write one question about the part that feels unclear.'],
    submit: ['Open the submission page.', 'Find the file you intend to submit.', 'Check the filename against the submission instructions.'],
    edit: ['Read one sentence of your draft aloud.', 'Mark one sentence that feels unclear.', 'Choose one paragraph to check. Leave the rest for later.'],
    resume: ['Find the spot where you stopped.', 'Read just the last sentence you wrote.', 'Put a note beside the next gap saying what belongs there.'],
    conclusion: ['Copy your main argument into the conclusion as a placeholder.', 'Finish “The main thing this shows is…”', 'List one point you want the reader to remember.'],
    intro: ['Finish “This paper will explore…” in rough words.', 'Write a one-line answer to the question.', 'Put the topic at the top of the page.'],
    paragraph: ['Write one point this paragraph needs to make.', 'Paste one piece of evidence under the heading.', 'Finish “This matters because…”'],
    outline: ['Put the task question at the top of a page.', 'Type one rough section heading.', 'Write down one idea that belongs in the middle.'],
    essay: ['Paste the question into your document.', 'Finish “I think the answer is…” in your own words.', 'Write one bullet point you might use.'],
    reflect: ['Name one moment you want to reflect on.', 'Finish “What surprised me was…”', 'Write down one feeling you noticed at the time.'],
    references: ['Find the author of one source.', 'Check the year on one reference.', 'Match one in-text citation to your reference list.'],
    research: ['Type two keywords into your library search.', 'Write one question you want a source to answer.', 'Choose one search term from the task description.'],
    read: ['Read just the first sentence of the next paragraph.', 'Scan the next heading.', 'Put your finger on the line where you want to start.'],
    summary: ['Write one thing you remember from the reading.', 'Find the sentence that states the main argument.', 'Finish “In a nutshell…” in your own words.'],
    study: ['Choose one topic to review.', 'Turn one heading into a question.', 'Write one fact you remember without checking your notes.'],
    maths: ['Copy just the first question.', 'Underline what you need to find.', 'Write down one value the question gives you.'],
    slides: ['Give one slide a rough title.', 'Write one thing you want your audience to remember.', 'Sketch one slide on paper.'],
    practise: ['Say your opening line out loud.', 'Talk through one slide without timing yourself.', 'Write a cue word for your first point.'],
    watch: ['Open the recording at the point you left off.', 'Play just ten seconds.', 'Write down one question you want the recording to answer.'],
    laundry: ['Put one item of clothing in the hamper.', 'Bring the basket to the washing machine.', 'Put one item in the machine.'],
    fold: ['Fold one item of clothing.', 'Pair up two socks.', 'Put away one clean item.'],
    dishes: ['Put one dirty dish by the sink.', 'Rinse one cup.', 'Wash one spoon.'],
    clean: ['Put one thing back where it belongs.', 'Pick one small surface to clear.', 'Put one piece of rubbish in the bin.'],
    shower: ['Put a towel within reach.', 'Choose one clean item to wear afterwards.', 'Walk to the bathroom.'],
    teeth: ['Pick up your toothbrush.', 'Put toothpaste on the brush.', 'Brush just the front teeth to begin.'],
    bed: ['Put your phone on charge away from the bed.', 'Dim one light.', 'Turn down the covers.'],
    move: ['Put on your shoes.', 'Stand by the door for a moment.', 'Pick a nearby point to walk to.'],
    food: ['Choose one ingredient you already have.', 'Put one plate or bowl on the bench.', 'Look in the fridge for one easy option.'],
    shop: ['Write down one thing you need to buy.', 'Check whether you still have one staple at home.', 'Put a shopping bag by the door.'],
    bill: ['Find the bill you need to pay.', 'Check the due date.', 'Find the amount owing.'],
    form: ['Open the form at the first unanswered field.', 'Read just the first instruction.', 'Find one document the form asks for.'],
    plan: ['Write down one thing on your mind.', 'Mark one thing that has a deadline.', 'Pick one thing that can wait until tomorrow.'],
    video: ['Put one clip on the timeline.', 'Play the first five seconds of the footage.', 'Mark one place where you might cut.'],
    code: ['Open the project folder.', 'Write one line describing what should happen.', 'Find the file you last worked on.']
  };
  // Prefer the earliest action. More specific actions win ties.
  const rules = [
    [/\b(?:reply(?:ing)?|respond(?:ing)?|answer(?:ing)? (?:an? |the |my )?(?:email|message))\b/, 'reply'],
    [/\b(?:read(?:ing)?|check(?:ing)?) (?:my |an? |the )?(?:emails?|messages?|inbox)\b/, 'inbox'],
    [/\b(?:email(?:ing)?|e mail|message|messaging|contact(?:ing)?|send(?:ing)? (?:an? |the |my )?(?:email|message))\b/, 'email'],
    [/\b(?:call(?:ing)?|phone(?= (?:my|the|a|mum|dad|home)\b)|ring|phoning)\b/, 'call'],
    [/\b(?:book(?:ing)?|schedule|make|reschedule) .{0,25}\b(?:appointment|doctor|dentist|gp|meeting|haircut|visit)\b/, 'book'],
    [/\b(?:submit(?:ting)?|upload(?:ing)?|hand(?:ing)? in|turn in)\b/, 'submit'],
    [/\b(?:edit(?:ing)?|cut|trim)\b.{0,22}\b(?:film|video|footage|clip|reel)\b/, 'video'],
    [/\b(?:proof ?read(?:ing)?|edit(?:ing)?|rewrite|rewriting|polish|revise|review|check)\b.{0,25}\b(?:draft|essay|assignment|report|paper|writing|paragraph|intro|conclusion)\b/, 'edit'],
    [/\b(?:reference list|referencing|references|citations?|bibliography|apa ?7|cite|citing)\b/, 'references'],
    [/\b(?:summari[sz](?:e|ing)|summary|take notes|making notes)\b/, 'summary'],
    [/\b(?:find(?:ing)?|search(?:ing)? for|look(?:ing)? for|locate)\b.{0,32}\b(?:sources?|articles?|papers?|research|evidence|journals?|studies)\b|\bresearch(?:ing)?\b(?! (?:papers*|essay|report|assignment|proposal)\b)/, 'research'],
    [/\b(?:read(?:ing)?|skim|skimming)\b.{0,25}\b(?:instructions?|rubric|brief|criteria|assignment question)\b/, 'brief'],
    [/\b(?:read(?:ing)?|skim|skimming)\b/, 'read'],
    [/\b(?:study(?:ing)?|revis(?:e|ing)|review(?:ing)?|memorise|prepare for)\b/, 'study'],
    [/\b(?:practise|practice|rehearse|rehearsing|practising)\b.{0,25}\b(?:talk|speech|presentation|slides)\b/, 'practise'],
    [/\b(?:fold(?:ing)?|put(?:ting)? away)\b.{0,22}\b(?:clothes|washing|laundry)\b/, 'fold'],
    [/\b(?:wash(?:ing)? up|dishes|dishwasher)\b/, 'dishes'],
    [/\b(?:cook(?:ing)?|meal prep|prepare food)\b/, 'food'],
    [/\b(?:tidy(?:ing)?|clean(?:ing)?|declutter(?:ing)?|vacuum(?:ing)?)\b/, 'clean'],
    [/\b(?:watch(?:ing)?|listen to)\b.{0,24}\b(?:recording|lecture|video|webinar|tutorial)\b/, 'watch']
  ];
  let key, pos = Infinity;
  for (const [pattern, name] of rules) {
    const i = (name === "study" ? t.replace(/literature review/g, "                 ") : t).search(pattern);
    if (i >= 0 && i < pos) { key = name; pos = i; }
  }
  if (/\bextension\b/.test(t) && (key === 'email' || /\b(?:ask|apply|request|need)\b/.test(t) && !key)) key = 'extension';
  if (!key) {
    const topics = [
      [/\b(?:appointment|dentist)\b/, 'book'],
      [/\b(?:rubric|task instructions|assignment brief|marking criteria)\b/, 'brief'],
      [/\b(?:slides?|presentation|power ?point|speech)\b/, 'slides'],
      [/\b(?:conclusion|concluding paragraph)\b/, 'conclusion'],
      [/\b(?:intro|introduction|opening paragraph)\b/, 'intro'],
      [/\b(?:body paragraph|paragraphs?)\b/, 'paragraph'],
      [/\b(?:outline|essay plan|plan my essay)\b/, 'outline'],
      [/\b(?:reflection|reflective)\b/, 'reflect'],
      [/\b(?:essay|assignment|report|draft|paper|proposal|thesis|dissertation|literature review|discussion post)\b/, /\b(?:finish|continue|complete|resume|get back to|keep writing|already started)\b/.test(t) ? 'resume' : 'essay'],
      [/\b(?:maths?|equations?|algebra|statistics|problem set)\b/, 'maths'],
      [/\b(?:exam|test|quiz|revision|flashcards?|homework|study notes)\b/, 'study'],
      [/\b(?:article|chapter|textbook|book)\b/, 'read'],
      [/\b(?:laundry|washing|wash clothes)\b/, 'laundry'],
      [/\b(?:shower|bathe)\b/, 'shower'],
      [/\b(?:brush|brushing) (?:my )?teeth\b/, 'teeth'],
      [/\b(?:go to bed|get ready for bed|bedtime)\b/, 'bed'],
      [/\b(?:exercise|go for a (?:walk|run)|gym|work out|workout)\b/, 'move'],
      [/\b(?:groceries|grocery|shopping|supermarket)\b/, 'shop'],
      [/\b(?:dinner|lunch|breakfast|meal|snack)\b/, 'food'],
      [/\b(?:bills?|invoice|rent)\b/, 'bill'],
      [/\b(?:form|application|paperwork)\b/, 'form'],
      [/\b(?:to do list|todo list|plan (?:my |the )?(?:week|day)|organise my day)\b/, 'plan'],
      [/\b(?:video editing|film editing)\b/, 'video'],
      [/\b(?:coding|code|debug|programming)\b/, 'code']
    ];
    key = topics.find(([pattern]) => pattern.test(t))?.[1];
  }
  const matched=!key;
  if(!key)key=classifyTask(t);
  return {key,ideas:steps[key]||[],matched};
}
const classifyTask = (() => {
  const examples = {
    inbox: 'clear inbox|sort through unread mail|check notifications|catch up on correspondence|inbox zero',
    reply: 'get back to tutor|respond to boss|answer correspondence|write back to lecturer|send response',
    email: 'send mail|compose message|reach out to professor|send lecturer a note|draft correspondence',
    extension: 'ask for more time|request extra time|move due date|extend deadline|deadline flexibility',
    call: 'make a phonecall|give mum a call|give dad a ring|dial number|return missed calls|telephone clinic',
    book: 'arrange checkup|reserve slot|organise consultation|see dentist|schedule haircut|make booking',
    brief: 'understand instructions|work out requirements|decode question|figure out expectations|what am i supposed to submit',
    submit: 'lodge assessment|turn coursework in|hand coursework in|send final copy|lodge work online',
    edit: 'fix typos|check spelling|correct grammar|improve wording|revise text|polish writing|fix punctuation',
    resume: 'pick up where i left off|keep working on draft|carry on writing|return to unfinished work|finish writing',
    conclusion: 'wrap up argument|closing section|final thoughts|write ending|sum up argument',
    intro: 'opening line|beginning of paper|write opening section|first sentence|introduce topic',
    paragraph: 'support point with evidence|topic sentence|explain evidence|link ideas|develop argument',
    outline: 'structure ideas|create mind map|organise headings|map out argument|plan structure',
    essay: 'academic writing|coursework writing|write assessment|write discussion|compose paper|written assessment',
    reflect: 'learning journal|personal learning experience|reflect on placement|journal entry|what did i learn',
    references: 'format sources|works cited|source list|acknowledge authors|apa style|harvard style',
    research: 'look for evidence|library search|scholarly sources|search databases|peer reviewed sources|locate studies',
    read: 'get through pages|go through textbook|assigned readings|weekly readings|skim text|next few pages',
    summary: 'capture key points|condense text|jot down main ideas|take lecture notes|key takeaways',
    study: 'go over notes|learn vocabulary|memorise facts|prepare for finals|practice questions|recall concepts',
    maths: 'solve problems|calculate average|solve equations|work out percentages|do sums|number problems',
    slides: 'build deck|create slide deck|make keynote|prepare talk|present findings|pitch deck',
    practise: 'run through talk|rehearse speech|practice pitch|say lines aloud|practice talk',
    watch: 'catch up on lectures|play recording|online lecture|recorded class|watch webinar|listen to podcast',
    laundry: 'dirty clothes|put a load on|wash bedding|load washer|wash towels|clothes hamper',
    fold: 'sort clean clothes|pair socks|put shirts away|put clothes away|fold towels',
    dishes: 'empty sink|wash plates|scrub pans|dirty cups|wash cutlery|rinse bowls',
    clean: 'messy room|sort out mess|clear desk|clear bench|pick up rubbish|organise bedroom|sweep floor|take out trash',
    shower: 'wash myself|freshen up|take bath|wash hair|have bath',
    teeth: 'brush teeth|brush my teeth|toothbrushing|dental hygiene|toothbrush',
    bed: 'wind down|go to sleep|settle for night|turn in for night|get ready for sleep',
    move: 'go jogging|go running|take walk|walk dog|get moving|physical activity|go outside for walk',
    food: 'make something to eat|feed myself|prepare something to eat|make sandwich|fix food|eat something',
    shop: 'buy food|pick up milk|get groceries|buy ingredients|weekly shop|grocery run',
    bill: 'pay electricity|pay utilities|pay water|pay gas|pay rates|overdue payment|pay internet',
    form: 'fill in details|complete documents|enrolment documents|fill out paperwork|registration details',
    plan: 'organise tasks|prioritise workload|sort priorities|make list|manage deadlines|schedule tasks|organize tasks',
    video: 'edit footage|splice clips|cut together film|trim clips|assemble footage|edit reel',
    code: 'fix bug|build app|troubleshoot script|write python|fix website|implement feature|javascript error'
  };
  const stop = new Set('i me my the a an to for on in of it is am are need want should must have has please can you help with this that at just and how could would like really today tomorrow now start starting trying try'.split(' '));
  function tokens(text) {
    const words = String(text || '').toLowerCase().match(/[a-z]+/g) || [];
    return words.filter(w => !stop.has(w)).map(w => w.replace(/([^sui])s$/, '$1'));
  }
  let docs;
  const idf = new Map();
  function vector(words) {
    const values = new Map();
    for (const w of words) values.set(w, (values.get(w) || 0) + (idf.get(w) || 4));
    const norm = Math.sqrt([...values.values()].reduce((s,v) => s + v*v, 0));
    for (const [w,v] of values) values.set(w, v / norm);
    return values;
  }
  function fit() {
    docs = [];
    for (const [key, phrases] of Object.entries(examples)) {
      for (const phrase of phrases.split('|')) {
        const words = tokens(phrase);
        docs.push({key,words});
        for (const w of new Set(words)) idf.set(w,(idf.get(w) || 0)+1);
      }
    }
    for (const [w,n] of idf) idf.set(w, 1 + Math.log((docs.length+1)/(n+1)));
    for (const d of docs) d.v = vector(d.words);
  }
  return function classifyTask(text) {
    const words = tokens(text);
    if (!words.length || words.length > 40) return '';
    if (!docs) fit();
    const q = vector(words);
    const scores = new Map();
    for (const {key,v} of docs) {
      let similarity = 0, shared = 0;
      for (const [w,x] of v) if (q.has(w)) {
        similarity += q.get(w)*x;
        shared++;
      }
      if (shared < 2 && !(v.size === 1 && q.size === 1)) continue;
      scores.set(key, Math.max(scores.get(key) || 0, similarity));
    }
    const ranked = [...scores].sort((a,b) => b[1]-a[1]);
    if (!ranked.length || ranked[0][1] < 0.62 || ranked[0][1] - (ranked[1]?.[1] || 0) < 0.09) return '';
    return ranked[0][0];
  };
})();
// Follow-ups after a starting action. Display only one at a time.
const followUps={
 inbox:['Choose one message that needs a response.','Decide whether to reply now or flag it for later.'],
 reply:['Write a one-line answer in your draft.','Check whether the sender asked a second question.'],
 email:['Write the main request in one sentence.','Add a greeting and check the draft before deciding whether to send.'],
 extension:['Write one sentence explaining what you need.','Check the extension process for your course.'],
 call:['Write down the outcome you want from the call.','Put any details you might need beside the phone.'],
 book:['Check one available time against your calendar.','Note the time you prefer before confirming anything.'],
 brief:['Turn the first instruction into a question.','Write a rough answer in a few words.'],
 submit:['Open the file and check the first page.','Check the upload requirements before submitting.'],
 edit:['Try a shorter version of one sentence.','Read the new version aloud once.'],
 resume:['Write a few words about what comes next.','Turn those words into one rough sentence.'],
 conclusion:['Name one finding that supports your main point.','Explain why that finding matters in a sentence.'],
 intro:['Name the first point you’ll cover.','Add a few words about why it matters.'],
 paragraph:['Explain how your evidence supports your point.','Link the point back to the question in a few words.'],
 outline:['Write one rough heading for the next idea.','Add one example under either heading.'],
 essay:['Choose one point you could argue.','Name one example that might support it.'],
 reflect:['Describe what you did in that moment.','Write one thing you might do differently next time.'],
 references:['Compare one reference with the original source.','Correct one missing or misplaced detail.'],
 research:['Read the title of one search result.','Check its abstract for a link to your question.'],
 read:['Read one more sentence.','Say the main idea in your own words.'],
 summary:['Identify one supporting detail.','Explain the idea without looking at the text.'],
 study:['Try to answer one question from memory.','Check just that answer against your notes.'],
 maths:['Choose the first operation to try.','Write down one line of working.'],
 slides:['Add one short point to the slide.','Say out loud what you would tell the audience.'],
 practise:['Say your next point without looking down.','Mark one place to pause.'],
 watch:['Play the next 30 seconds.','Note one phrase you want to remember.'],
 laundry:['Collect one more item for the same load.','Check one care label.'],
 fold:['Fold one more item.','Put the folded items in one place.'],
 dishes:['Wash one item within reach.','Put that item on the rack.'],
 clean:['Pick one item from that area.','Put it where it belongs or set it aside.'],
 shower:['Put your toiletries within reach.','Check that the water feels comfortable.'],
 teeth:['Brush one side of your teeth.','Move to the next side.'],
 bed:['Set aside one thing you won’t need tonight.','Get comfortable under the covers.'],
 move:['Take a few steps at a comfortable pace.','Choose whether to go a little further.'],
 food:['Choose one simple thing to make with what you have.','Get one utensil ready.'],
 shop:['Check one cupboard for a missing item.','Add that item to your list if needed.'],
 bill:['Check the amount against the bill details.','Note the due date in your calendar.'],
 form:['Read the next field.','Fill in one answer you already know.'],
 plan:['Choose one priority for today.','Give it a small window in your calendar.'],
 video:['Choose a moment you want to keep.','Mark the end of that moment.'],
 code:['Find one place where the behaviour starts.','Write a small example of the expected result.']
};
function planFor(input){
 const t=input.toLowerCase().trim();
 const cases=[
 [/\b(book|booking|reserve|arrange|find)\b.*\b(flights?|airfare|tickets?|plane)\b/,['Write down your departure and arrival cities.','Choose one possible travel date.','Look up one fare for that date.'],'Write just the departure city.'],
 [/\b(empty|unload|clear|put away)\b.*\b(dishwasher|clean dishes|plates)\b/,['Take one clean item out of the dishwasher.','Put it where it belongs.','Choose one more item from the same rack.'],'Open the dishwasher.'],
 [/turn in for the night|ready for bed|go to sleep/,['Dim one light.','Put one thing away for the night.','Turn down the covers.'],'Choose a light to dim.'],
 [/\b(finish|resume|continue|return to|get back to)\b.*\b(essay|paper|report|assignment|draft)\b/,['Find the last sentence you wrote.','Read it once, without editing.','Write a few words about what comes next.'],'Open your draft at the last page you worked on.'],
 [/\b(email|ask|contact|write to)\b.*\b(extension|extra time)\b/,['In a draft, type “Could I please request an extension?”','Add the task name and current due date.','Suggest a new date and check the course process.'],'Open an empty draft. Leave the address blank.'],
 [/\b(meeting|minutes|agenda)\b.*\b(notes|minutes|summary|agenda)\b|prepare for (a |the )?meeting/,['Write the meeting name at the top of a note.','Add one decision that needs attention.','Write one question about that decision.'],'Open a blank note.'],
 [/\b(leave|head out|get out)\b.*\b(house|work|school|uni|door)\b/,['Put your keys beside your bag.','Put one thing you need in the bag.','Put on your shoes.'],'Locate your keys.']
 ];
 for(const [re,steps,tiny] of cases)if(re.test(t))return {steps,tiny};
 const {ideas,key,matched}=suggestSteps(t);
 if(!ideas.length)return null;
 const easier={email:'Open your mail app.',edit:'Point to one sentence you might change.',read:'Find the place where you left off.',essay:'Find the assignment question.',dishes:'Stand or sit near the sink.',clean:'Point to one item that is out of place.',study:'Find the name of one topic.',call:'Find the person’s name in your contacts.',move:'Put your shoes within reach.',laundry:'Find a single item to wash.',research:'Choose one keyword.',slides:'Open your slide deck.',reply:'Find the sender’s name.',resume:'Open the draft.',book:'Name the place you need to contact.'};
 return {steps:[ideas[0],...followUps[key]],alternates:ideas.slice(1),tiny:easier[key],matched};
}
