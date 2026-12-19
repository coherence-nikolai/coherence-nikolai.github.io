const CONTRACTIONS = {
  en: [
    // Fear cluster
    'Anxious', 'Afraid', 'Dreading', 'Panicking', 'Unsafe',
    // Overwhelm cluster
    'Overwhelmed', 'Scattered', 'Spiralling', 'Swamped', 'Restless',
    // Stuck cluster
    'Stuck', 'Frozen', 'Trapped', 'Closed off', 'Confused',
    // Heaviness cluster
    'Heavy', 'Exhausted', 'Drained', 'Defeated', 'No way out',
    // Separation cluster
    'Disconnected', 'Alone', 'Unseen', 'Left behind', 'Invisible',
    // Self cluster
    'Not enough', 'Ashamed', 'Guilty', 'Broken', 'Raw',
    // Reactivity cluster
    'Angry', 'Resentful', 'Bitter', 'Jealous', 'Grieving',
    // Numbness cluster
    'Numb', 'Flat', 'Not here', 'Lost', 'Given up', 'Pressured'
  ],
  es: [
    // Fear cluster
    'Ansioso/a', 'Con miedo', 'Temiendo', 'En pánico', 'Sin seguridad',
    // Overwhelm cluster
    'Sobrepasado/a', 'Disperso/a', 'En espiral', 'Con todo encima', 'Inquieto/a',
    // Stuck cluster
    'Atascado/a', 'Congelado/a', 'Atrapado/a', 'Cerrado/a', 'Confundido/a',
    // Heaviness cluster
    'Pesado/a', 'Agotado/a', 'Sin nada que dar', 'Derrotado/a', 'Sin salida',
    // Separation cluster
    'Desconectado/a', 'Solo/a', 'Como que nadie me ve', 'Abandonado/a', 'Invisible',
    // Self cluster
    'No soy suficiente', 'Con vergüenza', 'Con culpa', 'Roto/a', 'En carne viva',
    // Reactivity cluster
    'Enojado/a', 'Con rabia', 'Amargado/a', 'Con celos', 'De duelo',
    // Numbness cluster
    'Entumecido/a', 'Apagado/a', 'No estoy', 'Perdido/a', 'Rendido/a', 'Presionado/a'
  ]
};

// The frequencies — what wants to be anchored
const FREQUENCIES = {
  en: [
    { name:'Steady',    hint:'the ground beneath the turbulence' },
    { name:'Open',      hint:'wider than this moment' },
    { name:'Clear',     hint:'signal through the noise' },
    { name:'Present',   hint:'only this, only now' },
    { name:'Held',      hint:'you are not alone in this' },
    { name:'Spacious',  hint:'room for all of it' },
    { name:'Trusting',  hint:'the evidence of your life' },
    { name:'Luminous',  hint:'the light that doesn\'t depend on circumstances' },
  ],
  es: [
    { name:'Firme',       hint:'el suelo bajo la turbulencia' },
    { name:'Abierto/a',   hint:'más amplio que este momento' },
    { name:'Claro/a',     hint:'señal a través del ruido' },
    { name:'Presente',    hint:'solo esto, solo ahora' },
    { name:'Sostenido/a', hint:'no estás solo/a en esto' },
    { name:'Espacioso/a', hint:'lugar para todo ello' },
    { name:'Confiando',   hint:'la evidencia de tu vida' },
    { name:'Luminoso/a',  hint:'la luz que no depende de las circunstancias' },
  ]
};

// Polarity seeds — the complementary truth for each contraction
const POLARITY_SEEDS = {
  en: {
    Anxious:       "And somewhere in me, there is a stillness the anxiety moves through.",
    Afraid:        "And I have met fear before, and I am still here.",
    Dreading:      "And the thing I dread has not arrived yet. Right now, I am intact.",
    Panicking:     "And my breath is still here. The body knows how to return.",
    Unsafe:        "And I have survived every unsafe moment I have ever faced.",
    Overwhelmed:   "And I have always found a way through. Every time.",
    Scattered:     "And my attention, when I choose it, is precise and clear.",
    Spiralling:    "And the spiral will slow. It always does. I have proof.",
    Swamped:       "And water finds its level. I know how to let things settle.",
    Restless:      "And beneath the restlessness, something in me is searching. That is alive.",
    Stuck:         "And something in me already knows the next small step.",
    Frozen:        "And stillness is not the same as being stopped.",
    Trapped:       "And I have found unexpected exits before, when I stopped forcing.",
    'Closed off':  "And closing off was protection. And I am safe enough to open now.",
    Confused:      "And confusion means I am at the edge of something new. That is not failure.",
    Heavy:         "And this weight means something matters. I am not empty.",
    Exhausted:     "And rest is not weakness. The field replenishes.",
    Drained:       "And I have been refilled before. Restoration is real.",
    Defeated:      "And defeat is not the final word. I am still in the field.",
    'No way out':  "And I have found ways through before, from places that felt just like this.",
    Disconnected:  "And connection has found me before, without me forcing it.",
    Alone:         "And I have been alone before and discovered I was enough.",
    Unseen:        "And I see myself clearly. That is its own kind of witness.",
    'Left behind': "And I have not left myself behind, even now.",
    Invisible:     "And the field sees what others miss. I am not invisible here.",
    'Not enough':  "And enough is not a fixed line. I have always been enough for what mattered.",
    Ashamed:       "And shame lives in hiding. The fact I can name it is already movement.",
    Guilty:        "And guilt means I have a conscience. That is not nothing.",
    Broken:        "And what feels broken is often what has been most deeply used.",
    Raw:           "And raw means something real is close to the surface. That is aliveness.",
    Angry:         "And beneath this anger, there is something I care about deeply.",
    Resentful:     "And resentment carries a request. Something in me wants to be met.",
    Bitter:        "And bitterness is love that has not found its form yet.",
    Jealous:       "And jealousy shows me what I genuinely want. That desire is real.",
    Grieving:      "And grief is love with nowhere to go. The love is still here.",
    Numb:          "And the fact that I notice the numbness means I am still present.",
    Flat:          "And flatness is the field at rest before the next wave.",
    'Not here':    "And something in me is here enough to notice the absence.",
    Lost:          "And being lost means I am moving. I have not stopped.",
    'Given up':    "And even giving up took effort. Something in me still cares.",
    Pressured:     "And pressure means something matters enough to push. I can choose what I carry.",
  },
  es: {
    'Ansioso/a':          "Y en algún lugar en mí, hay una quietud a través de la cual se mueve la ansiedad.",
    'Con miedo':          "Y ya he enfrentado el miedo antes, y sigo aquí.",
    Temiendo:             "Y lo que temo aún no ha llegado. Ahora mismo, estoy intacto/a.",
    'En pánico':          "Y mi respiración sigue aquí. El cuerpo sabe cómo volver.",
    'Sin seguridad':      "Y he sobrevivido cada momento de inseguridad que he enfrentado.",
    'Sobrepasado/a':      "Y siempre he encontrado un camino. Cada vez.",
    'Disperso/a':         "Y mi atención, cuando la elijo, es precisa y clara.",
    'En espiral':         "Y la espiral se va a calmar. Siempre lo hace. Tengo prueba.",
    'Con todo encima':    "Y el agua encuentra su nivel. Sé cómo dejar que las cosas se asienten.",
    'Inquieto/a':         "Y bajo la inquietud, algo en mí está buscando. Eso está vivo.",
    'Atascado/a':         "Y algo en mí ya conoce el siguiente pequeño paso.",
    'Congelado/a':        "Y la quietud no es lo mismo que estar detenido/a.",
    'Atrapado/a':         "Y he encontrado salidas inesperadas antes, cuando dejé de forzar.",
    'Cerrado/a':          "Y cerrarse fue protección. Y ahora estoy lo suficientemente seguro/a para abrirme.",
    'Confundido/a':       "Y la confusión significa que estoy al borde de algo nuevo. Eso no es fracaso.",
    'Pesado/a':           "Y este peso significa que algo importa. No estoy vacío/a.",
    'Agotado/a':          "Y el descanso no es debilidad. El campo se repone.",
    'Sin nada que dar':   "Y he sido repuesto/a antes. La restauración es real.",
    'Derrotado/a':        "Y la derrota no es la última palabra. Sigo en el campo.",
    'Sin salida':         "Y he encontrado caminos antes, desde lugares que se sentían igual que este.",
    'Desconectado/a':     "Y la conexión me ha encontrado antes, sin que yo la forzara.",
    'Solo/a':             "Y he estado solo/a antes y descubrí que era suficiente.",
    'Como que nadie me ve': "Y me veo claramente. Eso es su propio tipo de testigo.",
    'Abandonado/a':       "Y no me he abandonado a mí mismo/a, incluso ahora.",
    Invisible:            "Y el campo ve lo que otros pierden. No soy invisible aquí.",
    'No soy suficiente':  "Y suficiente no es una línea fija. Siempre he sido suficiente para lo que importaba.",
    'Con vergüenza':      "Y la vergüenza vive en el ocultamiento. El hecho de que puedo nombrarla ya es movimiento.",
    'Con culpa':          "Y la culpa significa que tengo conciencia. Eso no es nada.",
    'Roto/a':             "Y lo que se siente roto es a menudo lo que ha sido más profundamente usado.",
    'En carne viva':      "Y estar en carne viva significa que algo real está cerca de la superficie. Eso es estar vivo/a.",
    'Enojado/a':          "Y debajo de este enojo, hay algo que me importa profundamente.",
    'Con rabia':          "Y la rabia lleva una petición. Algo en mí quiere ser encontrado.",
    'Amargado/a':         "Y la amargura es amor que aún no ha encontrado su forma.",
    'Con celos':          "Y los celos me muestran lo que genuinamente quiero. Ese deseo es real.",
    'De duelo':           "Y el duelo es amor sin a dónde ir. El amor sigue aquí.",
    'Entumecido/a':       "Y el hecho de que noto el entumecimiento significa que sigo presente.",
    'Apagado/a':          "Y lo apagado es el campo en reposo antes de la próxima ola.",
    'No estoy':           "Y algo en mí está lo suficientemente aquí para notar la ausencia.",
    'Perdido/a':          "Y estar perdido/a significa que me estoy moviendo. No me he detenido.",
    'Rendido/a':          "Y incluso rendirse requirió esfuerzo. Algo en mí todavía le importa.",
    'Presionado/a':       "Y la presión significa que algo importa lo suficiente. Puedo elegir lo que cargo.",
  }
};

// Witnessed — closing reflection after a complete session
const BODY_ZONES = {
  en: ['head', 'throat', 'chest', 'heart', 'solar plexus', 'belly', 'pelvis'],
  es: ['cabeza', 'garganta', 'pecho', 'corazón', 'plexo solar', 'vientre', 'pelvis']
};

// Breath invitations — used during Hold and Anchor phases
const BREATH_CUES = {
  en: {
    inhale: 'breathe in — all of it',
    hold:   'hold — both things at once',
    exhale: 'release — nothing needs resolving'
  },
  es: {
    inhale: 'inhala — todo ello',
    hold:   'sostén — las dos cosas a la vez',
    exhale: 'suelta — nada necesita resolverse'
  }
};


const tiles=['<svg viewBox="0 0 160 110"><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(0 80 55)" stroke="#c84421" stroke-width="3"/><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(20 80 55)" stroke="#c84421" stroke-width="3"/><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(40 80 55)" stroke="#c84421" stroke-width="3"/><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(60 80 55)" stroke="#c84421" stroke-width="3"/><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(80 80 55)" stroke="#c84421" stroke-width="3"/><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(100 80 55)" stroke="#c84421" stroke-width="3"/><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(120 80 55)" stroke="#c84421" stroke-width="3"/><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(140 80 55)" stroke="#c84421" stroke-width="3"/><ellipse cx="80" cy="55" rx="50" ry="16" transform="rotate(160 80 55)" stroke="#c84421" stroke-width="3"/></svg>', '<svg viewBox="0 0 160 110"><path d="M12 40 Q42 1 80 35 T148 24" stroke="#4937ad" stroke-width="9"/><path d="M12 52 Q42 10 80 47 T148 36" stroke="#4937ad" stroke-width="9"/><path d="M12 64 Q42 19 80 59 T148 48" stroke="#4937ad" stroke-width="9"/><path d="M12 76 Q42 28 80 71 T148 60" stroke="#4937ad" stroke-width="9"/><path d="M12 88 Q42 37 80 83 T148 72" stroke="#4937ad" stroke-width="9"/></svg>', '<svg viewBox="0 0 160 110"><rect x="27" y="20" width="72" height="72" rx="12" fill="#06877a"/><rect x="66" y="11" width="63" height="64" rx="12" fill="#193e3a" transform="rotate(18 97 43)"/><circle cx="80" cy="50" r="15" fill="#fceab6"/></svg>', '<svg viewBox="0 0 160 110"><ellipse cx="80" cy="88" rx="64" ry="12" fill="#a32b54"/><circle cx="80" cy="50" r="39" fill="#e24774"/><ellipse cx="71" cy="32" rx="16" ry="9" fill="#ff98b6" transform="rotate(-25 71 32)"/></svg>', '<svg viewBox="0 0 160 110"><circle cx="80.0" cy="54.0" r="4" fill="#8c480c"/><circle cx="77.62980591433171" cy="56.17113165177156" r="5" fill="#e27e00"/><circle cx="80.56249346496787" cy="47.59608465748388" r="6" fill="#373129"/><circle cx="85.86624481870389" cy="61.65322582997397" r="7" fill="#8c480c"/><circle cx="67.33972756836123" cy="51.75865566999026" r="8" fill="#e27e00"/><circle cx="93.56193862248648" cy="45.37650667499301" r="9" fill="#373129"/><circle cx="74.98923670159189" cy="72.6233999763075" r="4" fill="#8c480c"/><circle cx="69.63473178324435" cy="34.02974174441614" r="5" fill="#e27e00"/><circle cx="104.15138034363382" cy="62.82809816965445" r="6" fill="#373129"/><circle cx="53.25635222569866" cy="65.02903208001801" r="7" fill="#8c480c"/><circle cx="93.63432523583205" cy="24.892124078358513" r="8" fill="#e27e00"/><circle cx="90.56817597502953" cy="87.74079441242036" r="9" fill="#373129"/><circle cx="46.63610451979265" cy="34.64526981777797" r="4" fill="#8c480c"/><circle cx="120.81537899906233" cy="45.04730456620755" r="5" fill="#e27e00"/><circle cx="54.100228480939556" cy="90.79948145368988" r="6" fill="#373129"/><circle cx="73.83032210725013" cy="6.182090994706918" r="7" fill="#8c480c"/></svg>', '<svg viewBox="0 0 160 110"><path d="M67 15A40 40 0 0 0 67 95Z" fill="#2160b1"/><path d="M95 15A40 40 0 0 1 95 95Z" fill="#558ee3"/></svg>'];
