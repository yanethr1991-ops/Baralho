'use strict';

/* ══════════════════════════════════════════
   DADOS: MÓDULOS
   ══════════════════════════════════════════ */
const MODULES = [
  { id:1,  name:'Presente',             emoji:'💬', color:'#147855', level:'⭐ A1',        stars:1, xp:280,  xpReq:0,    desc:'O que você faz agora e com frequência'                                                   },
  { id:2,  name:'Pret. Perfeito',       emoji:'✅', color:'#b91c1c', level:'⭐⭐ A2',       stars:2, xp:280,  xpReq:260,  desc:'O que você fez e já experienciou'                                                        },
  { id:3,  name:'Pret. Imperfeito',     emoji:'🔄', color:'#b91c1c', level:'⭐⭐ A2',       stars:2, xp:280,  xpReq:520,  desc:'O que você fazia repetidamente no passado'                                               },
  { id:4,  name:'Pret. Indefinido',     emoji:'📖', color:'#b91c1c', level:'⭐⭐ A2',       stars:2, xp:390,  xpReq:780,  desc:'O que aconteceu em um momento definido'                                                  },
  { id:5,  name:'Futuro',               emoji:'🔮', color:'#1565c0', level:'⭐⭐ A2',       stars:2, xp:390,  xpReq:1040, desc:'O que você vai fazer'                                                                    },
  { id:6,  name:'Condicional',          emoji:'💭', color:'#78350f', level:'⭐⭐⭐ B1',     stars:3, xp:520,  xpReq:1400, desc:'O que você faria em hipóteses e sonhos'                                                  },
  { id:7,  name:'Subj. Presente',       emoji:'🌀', color:'#c2410c', level:'⭐⭐⭐ B1',     stars:3, xp:520,  xpReq:1680, desc:'Desejos, emoções e subjetividade'                                                        },
  { id:8,  name:'Subj. Passado',        emoji:'🎭', color:'#c2410c', level:'⭐⭐⭐⭐ B2',   stars:4, xp:650,  xpReq:2100, desc:'Hipóteses e desejos sobre o passado'                                                     },
  { id:9,  name:'Imperativo',           emoji:'📢', color:'#6b21a8', level:'⭐⭐ A2',       stars:2, xp:390,  xpReq:2380, desc:'Ordens, pedidos e conselhos diretos'                                                     },
  { id:10, name:'Tempos Compostos',     emoji:'🔗', color:'#002a8f', level:'⭐⭐⭐⭐ B2',   stars:4, xp:780,  xpReq:2800, desc:'Perfecto compuesto e formas avançadas'                                                   },
  { id:11, name:'Pret. Pluscuamperf.',  emoji:'⏪', color:'#6d28d9', level:'⭐⭐⭐⭐ B2',   stars:4, xp:650,  xpReq:3220, desc:'O que já havia acontecido antes de outro fato passado'                                   },
  { id:12, name:'Condicional Perfecto', emoji:'✨', color:'#0e7490', level:'⭐⭐⭐⭐⭐ C1', stars:5, xp:650,  xpReq:3640, desc:'O que teria acontecido se outra condição passada fosse diferente'                        },
];

/* ══════════════════════════════════════════
   SISTEMA DE XP E NÍVEIS
   ══════════════════════════════════════════ */
const XP_MAX = 4940;
const LEVELS = [
  [0,    '🌱 Explorador'],
  [280,  '✈️ Viajante'],
  [700,  '⚔️ Aventureiro'],
  [1400, '🧙 Mestre'],
  [2500, '👑 Lenda Ruta Maestra'],
];

/* ══════════════════════════════════════════
   ESTADO DA APLICAÇÃO
   ══════════════════════════════════════════ */
const STATE = {
  xp: 0,
  streak: 0,
  lastStudy: null,
  section: 'home',
  progress: {},   // { moduleId: 0..100 }
};

/* ══════════════════════════════════════════
   PERSISTÊNCIA (localStorage)
   ══════════════════════════════════════════ */
function loadState() {
  try {
    const raw = localStorage.getItem('bvst_v1');
    if (raw) {
      const saved = JSON.parse(raw);
      Object.assign(STATE, saved);
      if (saved.earned) Object.assign(DECK.earned, saved.earned);
    }
  } catch (_) {}
}

function saveState() {
  try {
    STATE.earned = DECK.earned;
    localStorage.setItem('bvst_v1', JSON.stringify(STATE));
  } catch (_) {}
}

/* ══════════════════════════════════════════
   NAVEGAÇÃO
   ══════════════════════════════════════════ */
function navTo(id) {
  // Seções
  document.querySelectorAll('.sec').forEach(s => s.classList.remove('active'));
  const sec = document.getElementById('sec-' + id);
  if (sec) sec.classList.add('active');

  // Botões da sidebar
  document.querySelectorAll('.sbn[data-sec]').forEach(b => b.classList.remove('active'));
  const btn = document.querySelector(`.sbn[data-sec="${id}"]`);
  if (btn) btn.classList.add('active');

  STATE.section = id;
  if (window.innerWidth <= 900) closeSidebar();

  // Scroll ao topo do main
  const main = document.getElementById('main');
  if (main) main.scrollTop = 0;

  if (id === 'quiz')        renderQuizHome();
  if (id === 'conquistas') renderBadges();
  if (id === 'cards')      updateTenseBanner();
}

function scrollToMods() {
  const el = document.getElementById('home-mods-anchor');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ══════════════════════════════════════════
   SIDEBAR (mobile)
   ══════════════════════════════════════════ */
function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('sb-overlay');
  const isOpen = sb.classList.contains('open');
  sb.classList.toggle('open', !isOpen);
  ov.classList.toggle('open', !isOpen);
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sb-overlay').classList.remove('open');
}

/* ══════════════════════════════════════════
   XP
   ══════════════════════════════════════════ */
function addXP(amount) {
  STATE.xp = Math.min(STATE.xp + amount, XP_MAX);
  updateXPUI();
  saveState();
}

function getLevelName(xp) {
  let name = LEVELS[0][1];
  for (const [t, n] of LEVELS) { if (xp >= t) name = n; }
  return name;
}

function updateXPUI() {
  const pct = (STATE.xp / XP_MAX) * 100;
  const fill  = document.getElementById('sb-xp-fill');
  const val   = document.getElementById('sb-xp-val');
  const lvl   = document.getElementById('sb-level');
  const mobXP = document.getElementById('mob-xp');
  if (fill)  fill.style.width     = pct + '%';
  if (val)   val.textContent      = STATE.xp + ' XP';
  if (lvl)   lvl.textContent      = getLevelName(STATE.xp);
  if (mobXP) mobXP.textContent    = STATE.xp;
}

/* ══════════════════════════════════════════
   STREAK
   ══════════════════════════════════════════ */
function updateStreak() {
  const today     = new Date().toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  if (STATE.lastStudy !== today) {
    if (STATE.lastStudy === yesterday) {
      STATE.streak = (STATE.streak || 0) + 1;
    } else {
      STATE.streak = 1;
    }
    STATE.lastStudy = today;
    saveState();
  }

  const num   = document.getElementById('sb-streak');
  const badge = document.getElementById('streak-badge');
  if (num) num.textContent = STATE.streak;
  if (badge) {
    if (STATE.streak >= 30)     badge.textContent = '🏆 Pro';
    else if (STATE.streak >= 7) badge.textContent = '🔥 ' + STATE.streak + 'd';
    else if (STATE.streak > 1)  badge.textContent = STATE.streak + 'd';
    else                        badge.textContent = 'Novo';
  }
}

/* ══════════════════════════════════════════
   RENDERIZAÇÃO: CARDS DE MÓDULO
   ══════════════════════════════════════════ */
function buildModCard(mod) {
  const locked  = STATE.xp < mod.xpReq;
  const prog    = locked ? 0 : (STATE.progress[mod.id] || 0);
  const stars   = '⭐'.repeat(mod.stars);
  const lockCls = locked ? 'mod-locked' : 'mod-unlocked';
  const click   = locked ? '' : `onclick="navToModule(${mod.id})"`;
  const xpLeft  = mod.xpReq - STATE.xp;

  return `
<div class="mod-card ${lockCls}" style="--mc:${mod.color}" ${click}>
  <div class="mod-num">MÓDULO ${mod.id}</div>
  <div class="mod-emoji">${mod.emoji}</div>
  <div class="mod-name">${mod.name}</div>
  <div class="mod-level">${mod.level}</div>
  <div class="mod-stars">${stars}</div>
  <div class="mod-desc">${mod.desc}</div>
  <div class="mod-footer">
    <span class="mod-xp">⚡ ${mod.xp} XP</span>
    ${locked
      ? `<span class="mod-lock-icon">🔒 Faltam ${xpLeft} XP</span>`
      : '<span class="mod-open">▶ Estudar</span>'}
  </div>
  ${prog > 0 ? `<div class="mod-prog"><div class="mod-prog-fill" style="width:${prog}%;background:${mod.color}"></div></div>` : ''}
</div>`;
}

function renderGrid(containerId) {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = MODULES.map(buildModCard).join('');
}

/* ══════════════════════════════════════════
   RENDERIZAÇÃO: LISTA DE MÓDULOS NA SIDEBAR
   ══════════════════════════════════════════ */
function renderSidebarModules() {
  const el = document.getElementById('sb-mod-list');
  if (!el) return;
  el.innerHTML = MODULES.map(mod => {
    const locked = STATE.xp < mod.xpReq;
    return `
<button class="sbm" ${locked ? 'disabled' : `onclick="navToModule(${mod.id})"`}>
  <span class="sbm-dot" style="background:${locked ? '#ccc' : mod.color}"></span>
  <span class="sbm-num">${mod.id}</span>
  <span>${mod.name}</span>
  ${locked ? '<span class="sbm-lock">🔒</span>' : ''}
</button>`;
  }).join('');
}

/* ══════════════════════════════════════════
   INICIALIZAÇÃO
   ══════════════════════════════════════════ */
function init() {
  loadState();
  updateStreak();
  updateXPUI();
  renderSidebarModules();
  renderGrid('home-mods-grid');
  renderGrid('map-mods-grid');
  renderQuizHome();
  renderBadges();
  checkBadges(true);  // retroativo silencioso

  // Wire sidebar nav buttons
  document.querySelectorAll('.sbn[data-sec]').forEach(btn => {
    btn.addEventListener('click', () => navTo(btn.getAttribute('data-sec')));
  });

  // Restore last section
  if (STATE.section && STATE.section !== 'home') navTo(STATE.section);

  initCards();
}

/* ══════════════════════════════════════════
   CORES E ÍCONES POR TEMPO
   ══════════════════════════════════════════ */
const TENSE_COLORS = {
  infinitivo: '#002a8f',
  presente:   '#147855',
  passado:    '#b91c1c',
  futuro:     '#1565c0',
  subjuntivo: '#c2410c',
  condicional:'#78350f',
  imperativo: '#6b21a8',
};
const TENSE_ICONS = {
  infinitivo: '🔤', presente: '▶', passado: '⏮', futuro: '🔮',
  subjuntivo: '🌀', condicional: '💭', imperativo: '📢',
};

/* ══════════════════════════════════════════
   DADOS DO BARALHO — HABLAR
   ══════════════════════════════════════════ */
const CARD_DATA = {
  hablar: [
    {
      verb:'HABLAR', tense:'infinitivo', label:'Infinitivo', emoji:'🔤', level:'A1', xp:10,
      tagline:'A forma base — o verbo raiz',
      explain:'Hablar é a forma neutra do verbo, sem conjugação. Aparece após verbos auxiliares, preposições e em estruturas verbais.',
      struct:'Raiz: habl- + terminação -ar',
      conjBase:'habl + ar',
      phrase:'Quiero hablar contigo.',
      tr:'Quero falar com você.',
      ctx:'Usado depois de querer, poder, deber, necesitar e ir a.',
      mem:'HABLar → HABLar = HABLAR. Pense: "eu HABLO porque eu quero HABLAR".',
      err:'Não use o infinitivo onde precisa conjugar: ❌ Yo hablar mucho → ✅ Yo hablo mucho.',
      challenge:'Complete: "Necesito ___ con el médico."',
      mission:'Diga uma coisa que você quer fazer hoje usando "Quiero ___".',
      curiosity:'O sufixo -ar vem do latim -āre. Verbos em -ar são o grupo mais numeroso do espanhol.',
      pron:'[a·BLAR]',
      emo:'😊',
    },
    {
      verb:'HABLAR', tense:'presente', label:'Presente', emoji:'💬', level:'A1', xp:20,
      tagline:'O que você faz agora ou com frequência',
      explain:'O presente do indicativo expressa ações habituais, verdades gerais e o que está acontecendo agora.',
      struct:'Raiz: habl- + terminações -o, -as, -a, -amos, -áis, -an',
      conjBase:'hablo · hablas · habla\nhablamos · habláis · hablan',
      phrase:'Ella habla muy rápido, pero yo hablo despacio.',
      tr:'Ela fala muito rápido, mas eu falo devagar.',
      ctx:'Use com expresiones como: siempre, nunca, a veces, todos los días.',
      mem:'YO → -O: siempre termina em -O. Você é o zero, o começo.',
      err:'Sem acento em "hablo/hablas/habla" — só em "habláis".',
      challenge:'Conjugue para TÚ e NOSOTROS.',
      mission:'Descreva sua rotina matinal com 2 verbos no presente.',
      curiosity:'O presente espanhol cobre tanto "falo" quanto "estou falando" — contexto define.',
      pron:'[ˈa·β̞lo]',
      emo:'🗣️',
    },
    {
      verb:'HABLAR', tense:'passado', label:'Pret. Indefinido', emoji:'📖', level:'A2', xp:30,
      tagline:'O que aconteceu em um momento definido',
      explain:'O pretérito indefinido narra eventos completos em um tempo passado específico ou delimitado.',
      struct:'Raiz: habl- + terminações -é, -aste, -ó, -amos, -asteis, -aron',
      conjBase:'hablé · hablaste · habló\nhablamos · hablasteis · hablaron',
      phrase:'Ayer hablé con mi profesora una hora.',
      tr:'Ontem falei com minha professora uma hora.',
      ctx:'Use com: ayer, el lunes, en 2020, hace un mes, de repente.',
      mem:'1ª pessoa termina em -É com acento — fácil de lembrar!',
      err:'Cuidado: "yo hablé" (com acento) ≠ "él habló" (com acento na 3ª).',
      challenge:'Mude para pretérito: "Hoy hablo con Juan."',
      mission:'Conte algo que você fez ontem usando "Ayer ___."',
      curiosity:'Hablé vem do latim fabulāvī — a mesma raiz de "fábula".',
      pron:'[a·ˈble]',
      emo:'📝',
    },
    {
      verb:'HABLAR', tense:'passado', label:'Pret. Imperfecto', emoji:'🔄', level:'A2', xp:30,
      tagline:'O que você fazia repetidamente no passado',
      explain:'O pretérito imperfecto descreve hábitos, estados ou ações em progresso no passado, sem foco no fim.',
      struct:'Raiz: habl- + terminações -aba, -abas, -aba, -ábamos, -abais, -aban',
      conjBase:'hablaba · hablabas · hablaba\nhablábamos · hablabais · hablaban',
      phrase:'De niña, hablaba español con mi abuela todos los días.',
      tr:'De criança, falava espanhol com minha avó todos os dias.',
      ctx:'Use com: cuando era niño/a, siempre, antes, de pequeño, mientras.',
      mem:'-ABA, -ABA, -ABA… parece uma música! Repita 3 vezes para memorizar.',
      err:'Não confundir com indefinido: habitual/estado → imperfecto; evento único → indefinido.',
      challenge:'Forme uma frase sobre o que você fazia nas férias escolares.',
      mission:'Descreva como era sua cidade quando você era criança.',
      curiosity:'O imperfecto não tem início ou fim claro — é uma ação "aberta" no tempo.',
      pron:'[a·βˈla·βa]',
      emo:'🔁',
    },
    {
      verb:'HABLAR', tense:'futuro', label:'Futuro', emoji:'🔮', level:'A2', xp:40,
      tagline:'O que você vai fazer — plano ou predição',
      explain:'O futuro simples expressa decisões, promessas ou predições. Verbos regulares mantêm o infinitivo completo + terminação.',
      struct:'Infinitivo hablar + terminações -é, -ás, -á, -emos, -éis, -án',
      conjBase:'hablaré · hablarás · hablará\nhoblaremos · hablaréis · hablarán',
      phrase:'Mañana hablaré con el director sobre el proyecto.',
      tr:'Amanhã falarei com o diretor sobre o projeto.',
      ctx:'Use com: mañana, el año que viene, algún día, cuando tenga tiempo.',
      mem:'Futuro = infinitivo + endings. Hablar → hablaré. Simples!',
      err:'Não confundir com "ir a + infinitivo" (futuro próximo informal): voy a hablar.',
      challenge:'Faça uma promessa usando hablar no futuro.',
      mission:'Escreva 2 planos para o próximo fim de semana com hablar e outro verbo.',
      curiosity:'O futuro em espanhol antigo era "hablar he" (hablaré) — "eu hei de falar".',
      pron:'[a·βla·ˈɾe]',
      emo:'🌅',
    },
    {
      verb:'HABLAR', tense:'subjuntivo', label:'Subj. Presente', emoji:'🌀', level:'B1', xp:50,
      tagline:'Desejos, emoções e dúvidas sobre o presente',
      explain:'O subjuntivo presente expressa subjetividade: desejos, emoções, dúvidas e pedidos indiretos. Sempre em oração subordinada.',
      struct:'Raiz: habl- → substituir vogal: habl- + e, -es, -e, -emos, -éis, -en',
      conjBase:'hable · hables · hable\nhablemos · habléis · hablen',
      phrase:'Espero que ella hable más despacio en clase.',
      tr:'Espero que ela fale mais devagar na aula.',
      ctx:'Após: querer que, esperar que, es importante que, ojalá, para que.',
      mem:'No subjuntivo, as vogais se "invertem": -ar → usa -e; -er/-ir → usa -a.',
      err:'Nunca use subjuntivo como oração principal sozinha: ❌ Hable mucho → ✅ Espero que hable mucho.',
      challenge:'Complete: "Es necesario que tú ___ (hablar) con calma."',
      mission:'Exprima um desejo sobre seu aprendizado de espanhol.',
      curiosity:'O nome "subjuntivo" vem do latim "sub-iunctus" = unido por baixo — é sempre subordinado.',
      pron:'[ˈa·βle]',
      emo:'💫',
    },
    {
      verb:'HABLAR', tense:'imperativo', label:'Imperativo', emoji:'📢', level:'A2', xp:40,
      tagline:'Ordens, pedidos e conselhos diretos',
      explain:'O imperativo afirmativo dá ordens ou conselhos. Para TÚ, é igual à 3ª pessoa do presente. Para USTED usa a forma do subjuntivo.',
      struct:'Tú: habla (igual 3ª pres.) · Usted: hable · Vosotros: hablad · Ustedes: hablen',
      conjBase:'habla (tú) · hable (Ud.)\nhablad (vos.) · hablen (Uds.)',
      phrase:'¡Habla más alto, por favor! No te entiendo.',
      tr:'Fale mais alto, por favor! Não te entendo.',
      ctx:'Use com: por favor, despacio, claro. Entonação sobe ou desce conforme o pedido.',
      mem:'Tú imperativo = 3ª pessoa presente. Habla = él habla → ¡Habla!',
      err:'Imperativo NEGATIVO é diferente: ❌ ¡No habla! → ✅ ¡No hables! (usa subjuntivo).',
      challenge:'Dê 2 conselhos usando o imperativo para um amigo que está estudando espanhol.',
      mission:'Grave um áudio (ou escreva) com 3 instruções para preparar um café, usando imperativos.',
      curiosity:'Em espanhol platense (Argentina/Uruguai) usa-se "vos": ¡Hablá! — com acento na última sílaba.',
      pron:'[ˈa·βla]',
      emo:'📣',
    },
  ],

  ser: [
    { verb:'SER', tense:'infinitivo', label:'Infinitivo', emoji:'✨', level:'A1', xp:10,
      tagline:'O verbo da identidade — quem você É!',
      explain:'SER descreve identidade permanente: profissão, origem, características essenciais. Se pode mudar, usa ESTAR.',
      struct:'SER — completamente irregular. Cada forma tem origem histórica própria.',
      conjBase:'ser',
      phrase:'Quiero ser la mejor versión de mí mismo.', tr:'Quero ser a melhor versão de mim mesmo.',
      ctx:'Após modais: quiero ser, puedo ser, voy a ser…',
      mem:'SER = SEmpre o mesmo = Identidade. ESTAR = ESTAdo temporário.',
      err:'"Soy cansado" ❌ → "Estoy cansado" ✓  |  Profissão = SER: "Soy profesora" ✓',
      challenge:'SER ou ESTAR? "Ella ___ profesora." / "Ella ___ enferma."',
      mission:'Descreva quem você é em 5 frases com SER: profissão, personalidade, origem, valores.',
      curiosity:'Português tem só "ser". Espanhol diferencia SER (essência) de ESTAR (estado).',
      pron:'SER — pronunciado exatamente igual ao português!', emo:'✨' },
    { verb:'SER', tense:'presente', label:'Presente', emoji:'🪞', level:'A1', xp:20,
      tagline:'Identidade, origem e profissão — agora!',
      explain:'SER no presente é completamente irregular — precisa memorizar. Mas é o mais usado do espanhol!',
      struct:'Formas únicas — cada uma vem de um radical latino diferente.',
      conjBase:'soy · eres · es\nsomos · sois · son',
      phrase:'Soy profesora de español y me encanta mi trabajo.', tr:'Sou professora de espanhol e adoro meu trabalho.',
      ctx:'Identidade, profissão, origem, características permanentes, hora.',
      mem:'SOY-ERES-ES-SOMOS-SOIS-SON. Repita como uma música!',
      err:'"Estoy profesora" ❌ → "Soy profesora" ✓',
      challenge:'Complete: "Nosotros ___ estudiantes de español muy dedicados."',
      mission:'Apresente-se em espanhol usando SER: quem você é, de onde vem, o que faz.',
      curiosity:'SOY vem do latim "sum", ERES de "es". Cada forma tem origem histórica diferente!',
      pron:'soy: soi | eres: EH-res | es: ehss | son: son', emo:'🪞' },
    { verb:'SER', tense:'passado', label:'Pret. Indefinido', emoji:'📜', level:'A2', xp:30,
      tagline:'Como as coisas foram — igual a IR!',
      explain:'SER no pretérito indefinido é IDÊNTICO a IR! O contexto diferencia. São "pretéritos fuertes" — sem acento gráfico.',
      struct:'raiz fuiste-/fue-/fui- — sem acento gráfico em nenhuma forma.',
      conjBase:'fui · fuiste · fue\nfuimos · fuisteis · fueron',
      phrase:'La reunión de ayer fue muy productiva.', tr:'A reunião de ontem foi muito produtiva.',
      ctx:'Eventos passados, como algo aconteceu, características em momento definido.',
      mem:'FUI = FUI mesmo! Igualzinho ao português. IR e SER têm formas idênticas no passado.',
      err:'SER e IR têm formas IDÊNTICAS no passado — só o contexto mostra o significado.',
      challenge:'Complete: "La fiesta ___ increíble. Todos ___ muy felices."',
      mission:'Descreva como foi seu último fim de semana usando SER no passado.',
      curiosity:'A fusão de SER e IR no passado aconteceu na evolução do latim ao espanhol medieval.',
      pron:'fui: FU-i | fue: FU-eh | fueron: FU-eh-ron', emo:'📜' },
    { verb:'SER', tense:'futuro', label:'Futuro', emoji:'🌅', level:'A2', xp:40,
      tagline:'O que você VAI SER',
      explain:'SER no futuro é completamente regular! seré, serás, será… Infinitivo + terminação.',
      struct:'ser + -é/-ás/-á/-emos/-éis/-án',
      conjBase:'seré · serás · será\nseremos · seréis · serán',
      phrase:'Algún día seré completamente bilingüe. Lo prometo.', tr:'Um dia serei completamente bilíngue. Eu prometo.',
      ctx:'Aspirações, previsões, promessas sobre identidade futura.',
      mem:'SE-RÉ, se-RÁS, se-RÁ — soa como "SERÁ que vai ser?"',
      err:'Não confundir: seré (futuro real) vs sería (hipotético).',
      challenge:'Complete: "En cinco años, ___ completamente fluente en español."',
      mission:'Escreva uma carta para você mesmo daqui 1 ano: "Querido yo: seré…"',
      curiosity:'"¿Quién será?" = "Quem será essa pessoa?" — futuro de SER para especular.',
      pron:'seRÉ — acento na terminação, padrão regular.', emo:'🌅' },
    { verb:'SER', tense:'subjuntivo', label:'Subjuntivo', emoji:'🎭', level:'B1', xp:60,
      tagline:'Desejos sobre identidade e essência',
      explain:'O subjuntivo de SER: SEA, SEAS, SEA… Para desejos profundos sobre quem alguém é.',
      struct:'que + sea/seas/sea/seamos/seáis/sean',
      conjBase:'sea · seas · sea\nseamos · seáis · sean',
      phrase:'Espero que seas muy feliz en tu nueva etapa de vida.', tr:'Espero que você seja muito feliz nessa nova fase.',
      ctx:'Desejos sobre a essência/identidade de alguém.',
      mem:'SEA flui como o mar. "Sea lo que sea" — subjuntivo que virou poesia!',
      err:'"Espero que eres" ❌ → "Espero que seas" ✓',
      challenge:'Complete: "Quiero que nuestra conversación ___ natural y sin miedo."',
      mission:'Escreva 3 desejos sinceros para pessoas queridas usando "Espero que seas…"',
      curiosity:'"Sea lo que sea" (seja o que for) é uma das expressões mais poéticas do espanhol.',
      pron:'SEH-ah (2 sílabas suaves)', emo:'🎭' },
    { verb:'SER', tense:'condicional', label:'Condicional', emoji:'🌈', level:'B1', xp:70,
      tagline:'Quem você seria em outro mundo',
      explain:'O condicional de SER: SERÍA, SERÍAS… Regular e elegante, com terminação -ía sempre tônica.',
      struct:'ser + -ía/-ías/-ía/-íamos/-íais/-ían',
      conjBase:'sería · serías · sería\nseríamos · seríais · serían',
      phrase:'Si estudiara todos los días, sería fluente mucho antes.', tr:'Se eu estudasse todos os dias, seria fluente muito antes.',
      ctx:'Hipóteses sobre identidade, pedidos educados, sonhos.',
      mem:'seRÍA — o -ía é sempre tônico. E você logo SERÁ, não só sería!',
      err:'"Si sería diferente" ❌ → "Si fuera diferente, sería mejor" ✓',
      challenge:'Complete: "Si viviera en Argentina, ___ muy diferente como persona."',
      mission:'Descreva quem você seria se falasse espanhol perfeitamente desde criança.',
      curiosity:'"¿Sería posible hablar con usted?" — soa refinado e profissional.',
      pron:'seRÍ-a (3 sílabas: se-RÍ-a)', emo:'🌈' },
    { verb:'SER', tense:'imperativo', label:'Imperativo', emoji:'💪', level:'A2', xp:50,
      tagline:'Seja quem você quer ser!',
      explain:'O imperativo de SER: SÉ (tú, com acento!) é a forma mais usada em frases motivacionais.',
      struct:'(tú): sé✦ | (usted): sea | (nosotros): seamos | (ustedes): sean',
      conjBase:'sé (tú)✦ · sea (Ud.)\nseamos (nos.) · sean (Uds.)',
      phrase:'¡Sé valiente, sé constante y habla español sin miedo!', tr:'Seja corajoso, seja constante e fale espanhol sem medo!',
      ctx:'Conselhos motivacionais, ordens sobre comportamento e caráter.',
      mem:'SÉ (com acento) = imperativo de SER. "SE" (sem acento) = pronome reflexivo.',
      err:'"Se amable" ❌ → "Sé amable" ✓. O acento não é opcional!',
      challenge:'Dê 3 conselhos motivacionais usando "¡Sé + adjetivo!"',
      mission:'Crie seu mantra pessoal em espanhol usando o imperativo de SER.',
      curiosity:'"Sé tú mismo/a" é uma das frases mais usadas no espanhol coloquial.',
      pron:'SÉ — uma sílaba com acento agudo.', emo:'💪' },
  ],

  tener: [
    { verb:'TENER', tense:'infinitivo', label:'Infinitivo', emoji:'🤲', level:'A1', xp:10,
      tagline:'Ter, possuir, sentir — o verbo mais versátil!',
      explain:'TENER é muito mais que "ter". Em espanhol você usa TENER para sentir fome, frio, calor, medo, idade…',
      struct:'TENER — radical irregular ten-/tien-',
      conjBase:'tener',
      phrase:'Quiero tener tiempo para todo lo que amo.', tr:'Quero ter tempo para tudo que amo.',
      ctx:'Após modais: quiero tener, necesito tener, voy a tener…',
      mem:'TENER = TENho. O radical TEN- aparece em quase todas as formas!',
      err:'"Tengo hambre" ✓ — em espanhol você TEM fome, não ESTÁ com fome.',
      challenge:'Traduza: "Estou com frio, com sono e tenho 25 anos."',
      mission:'Liste 5 coisas que você tem em espanhol: sentimentos, posses, obrigações.',
      curiosity:'TENER serve para: idade (tengo 30 años), sensações (tengo frío), obrigações (tengo que).',
      pron:'te-NER (E aberto, como em "terra")', emo:'🤲' },
    { verb:'TENER', tense:'presente', label:'Presente', emoji:'💡', level:'A1', xp:20,
      tagline:'YO TENGO — a irregularidade mais famosa!',
      explain:'TENER no presente tem YO TENGO (com G) e o ditongo TEN→TIEN nas formas tônicas.',
      struct:'tengo (yo) + ditongo TEN→TIEN nas formas tônicas.',
      conjBase:'tengo · tienes · tiene\ntenemos · tenéis · tienen',
      phrase:'Tengo muchas ganas de hablar contigo hoy.', tr:'Estou com muita vontade de falar com você hoje.',
      ctx:'Posse, sensações físicas, idade, obrigações com "que".',
      mem:'YO TENGO tem G, como: VENGO, PONGO, SALGO. Família dos verbos -GO!',
      err:'"Yo tiene" ❌ → "Yo tengo" ✓  |  "Tengo 30 años" ✓',
      challenge:'Complete: "Ella ___ una idea brillante. Nosotros ___ que escucharla."',
      mission:'Descreva seu dia usando TENER: o que você tem, sente, precisa fazer hoje.',
      curiosity:'Família -GO no presente: tengo, vengo, pongo, salgo, traigo, hago. Um padrão!',
      pron:'yo: TEN-go | tú: TYEN-es | él: TYEN-eh (ditongo IE!)', emo:'💡' },
    { verb:'TENER', tense:'passado', label:'Pret. Indefinido', emoji:'📦', level:'A2', xp:30,
      tagline:'TUVE — pretérito forte, sem acento gráfico!',
      explain:'TENER muda completamente no passado: TUVE, TUVISTE, TUVO… "Pretéritos fuertes" — acento na raiz.',
      struct:'raiz tuv- + -e/-iste/-o/-imos/-isteis/-ieron',
      conjBase:'tuve · tuviste · tuvo\ntuvimos · tuvisteis · tuvieron',
      phrase:'Ayer tuve que trabajar hasta tarde, pero valió la pena.', tr:'Ontem tive que trabalhar até tarde, mas valeu a pena.',
      ctx:'tuve que (tive que), tuve tiempo, tuve una reunión…',
      mem:'TUVE — a família: tener→tuve, estar→estuve, andar→anduve.',
      err:'"Yo tenía ayer" para ação única ❌ → "Yo tuve ayer" ✓',
      challenge:'Complete: "La semana pasada ___ que trabajar mucho."',
      mission:'Conta 3 situações em que você "teve que fazer algo" esta semana.',
      curiosity:'Pretéritos fuertes: tener→tuve, estar→estuve, poder→pude. Aprenda um, facilita todos!',
      pron:'TU-veh (tônica em TU, não VE)', emo:'📦' },
    { verb:'TENER', tense:'futuro', label:'Futuro', emoji:'🔭', level:'A2', xp:40,
      tagline:'TENDRÉ — radical irregular, terminação regular!',
      explain:'No futuro, TENER perde o E e ganha R: TENDR-. Mas as terminações são sempre regulares!',
      struct:'raiz tendr- + -é/-ás/-á/-emos/-éis/-án',
      conjBase:'tendré · tendrás · tendrá\ntendremos · tendréis · tendrán',
      phrase:'Pronto tendrás el español que siempre soñaste.', tr:'Em breve você terá o espanhol que sempre sonhou.',
      ctx:'Posse futura, obrigações futuras, planos e previsões.',
      mem:'TENDR = TENER perde E + ganha R. Igual a: PONDRÉ, SALDRÉ, VENDRÉ.',
      err:'"teneré" ❌ → "tendré" ✓',
      challenge:'Complete: "El próximo mes ___ más tiempo para practicar español."',
      mission:'Faça 5 promessas futuras começando com "Pronto tendré…"',
      curiosity:'Irregulares do futuro: tener→tendr, poner→pondr, salir→saldr, venir→vendr. São poucos!',
      pron:'ten-DRÉ (grupo DR junto, sem vogal no meio)', emo:'🔭' },
    { verb:'TENER', tense:'subjuntivo', label:'Subjuntivo', emoji:'🌀', level:'B1', xp:60,
      tagline:'TENGA — o G do desejo!',
      explain:'O subjuntivo de TENER mantém o G de TENGO: TENGA, TENGAS… Regra dourada: YO presente → Subjuntivo.',
      struct:'que + teng- + -a/-as/-a/-amos/-áis/-an',
      conjBase:'tenga · tengas · tenga\ntengamos · tengáis · tengan',
      phrase:'Espero que tengas mucha suerte en tu examen de español.', tr:'Espero que você tenha muita sorte na sua prova.',
      ctx:'Desejos sobre posse, recomendações, emoções ligadas ao que alguém tem.',
      mem:'yo TENGO → que yo TENGA. Vale para TODOS os irregulares -GO!',
      err:'"Espero que tienes" ❌ → "Espero que tengas" ✓',
      challenge:'Complete: "Es importante que ___ confianza para hablar español."',
      mission:'Expresse 3 desejos genuínos usando "Espero que tengas…"',
      curiosity:'tengo→tenga, pongo→ponga, traigo→traiga, hago→haga. Uma regra, muitos verbos!',
      pron:'TEN-ga (sem ditongo IE — só na raiz tônica)', emo:'🌀' },
    { verb:'TENER', tense:'condicional', label:'Condicional', emoji:'💭', level:'B1', xp:70,
      tagline:'TENDRÍA — mesmo radical do futuro, nova função!',
      explain:'O condicional usa o mesmo radical do futuro: TENDR- + ía. Aprenda um, ganhe os dois!',
      struct:'raiz tendr- + -ía/-ías/-ía/-íamos/-íais/-ían',
      conjBase:'tendría · tendrías · tendría\ntendríamos · tendríais · tendrían',
      phrase:'Si tuviera más tiempo, tendría un español mucho mejor.', tr:'Se eu tivesse mais tempo, teria um espanhol muito melhor.',
      ctx:'Hipóteses sobre posse, pedidos educados, condições imaginárias.',
      mem:'Futuro (tendré) e Condicional (tendría) compartilham o radical TENDR-.',
      err:'"Si tendría tiempo" ❌ → "Si tuviera tiempo, tendría…" ✓',
      challenge:'Complete: "Si pudiera elegir, ___ más vacaciones."',
      mission:'Descreva sua vida ideal usando "tendría" pelo menos 3 vezes.',
      curiosity:'Futuro e Condicional são irmãos: tendré/tendría, pondré/pondría, saldré/saldría.',
      pron:'ten-DRÍ-a (4 sílabas)', emo:'💭' },
    { verb:'TENER', tense:'imperativo', label:'Imperativo', emoji:'📢', level:'A2', xp:50,
      tagline:'¡TEN! — curto, irregular e poderoso!',
      explain:'O imperativo de TENER é TEN (tú) — irregular. Um dos 8 imperativos irregulares de TÚ.',
      struct:'(tú): ten✦ | (usted): tenga | (nosotros): tengamos | (ustedes): tengan',
      conjBase:'ten (tú)✦ · tenga (Ud.)\ntengamos (nos.) · tengan (Uds.)',
      phrase:'¡Ten paciencia! El español se aprende paso a paso.', tr:'Tenha paciência! O espanhol se aprende passo a passo.',
      ctx:'Conselhos: ten cuidado, ten paciencia, ten confianza, ten en cuenta…',
      mem:'Os 8 imperativos irregulares de TÚ: di, haz, ve, pon, sal, sé, TEN, ven.',
      err:'TEN (imperativo) ≠ TIENE (presente de él). A forma curta sem S é o imperativo!',
      challenge:'Dê 3 conselhos a um estudante iniciante começando com "Ten…"',
      mission:'Crie 5 frases motivacionais com "¡Ten + sustantivo!" (fe, valor, constancia…)',
      curiosity:'TEN é igual ao imperativo português. Fácil demais!',
      pron:'TEN — uma sílaba, igual ao português.', emo:'📢' },
  ],

  estar: [
    { verb:'ESTAR', tense:'infinitivo', label:'Infinitivo', emoji:'📍', level:'A1', xp:10,
      tagline:'ESTAR — o ser temporário, o estado que muda!',
      explain:'ESTAR expressa estados TEMPORÁRIOS: sentimentos, localização, condições. Se pode mudar, usa ESTAR!',
      struct:'ESTAR — irregular, raiz est- com variações.',
      conjBase:'estar',
      phrase:'Necesito estar tranquila para hablar bien en español.', tr:'Preciso estar tranquila para falar bem em espanhol.',
      ctx:'Após modais: quiero estar, necesito estar, voy a estar…',
      mem:'ESTAR = ESTAdo. Tudo que é temporário, que muda — é ESTAR!',
      err:'"Estoy profesora" ❌ (permanente → SER) | "Soy cansada" ❌ (temporário → ESTAR)',
      challenge:'SER ou ESTAR? "La sopa ___ fría." / "La sopa ___ deliciosa siempre."',
      mission:'Liste 5 estados emocionais que você pode ter em um dia com ESTAR.',
      curiosity:'ESTAR é usado para localização: "Madrid está en España" — cidades têm estados!',
      pron:'es-TAR (acento na última)', emo:'📍' },
    { verb:'ESTAR', tense:'presente', label:'Presente', emoji:'💫', level:'A1', xp:20,
      tagline:'ESTOY — a saudação mais universal!',
      explain:'ESTAR no presente: ESTOY (com Y). As formas estás, está, están levam acento.',
      struct:'estoy / estás✦ / está✦ / estamos / estáis / están✦',
      conjBase:'estoy · estás · está\nestamos · estáis · están',
      phrase:'—¿Cómo estás? —Estoy muy bien, gracias. ¿Y tú?', tr:'—Como você está? —Estou muito bem, obrigada.',
      ctx:'Estados emocionais, físicos, localização, condições temporárias.',
      mem:'ESTOY-ESTÁS-ESTÁ: as formas com acento marcam as formas especiais!',
      err:'"Soy bien" ❌ → "Estoy bien" ✓  |  Localização sempre com ESTAR.',
      challenge:'Complete: "Mi amigo ___ en Madrid. Nosotros ___ contentos por él."',
      mission:'Descreva onde você está, como se sente e o que está fazendo agora (5 frases).',
      curiosity:'"¿Cómo estás?" é o cumprimento mais universal. O estado muda, a essência não!',
      pron:'yo: es-TOY | tú: es-TÁS | él: es-TÁ', emo:'💫' },
    { verb:'ESTAR', tense:'passado', label:'Pret. Indefinido', emoji:'🗺️', level:'A2', xp:30,
      tagline:'ESTUVE — irmão de TUVE!',
      explain:'ESTAR no passado segue o padrão forte de TENER: ESTUVE, ESTUVISTE…',
      struct:'raiz estuv- + -e/-iste/-o/-imos/-isteis/-ieron',
      conjBase:'estuve · estuviste · estuvo\nestuvimos · estuvisteis · estuvieron',
      phrase:'Estuve en Buenos Aires el año pasado. ¡Fue increíble!', tr:'Estive em Buenos Aires no ano passado. Foi incrível!',
      ctx:'Localizações passadas, estados emocionais passados.',
      mem:'ESTUVE = família ESTUV-/TUV-. Mesma terminação de TUVE!',
      err:'"Estaba en Buenos Aires el año pasado" para ação pontual ❌ → "Estuve" ✓',
      challenge:'Complete: "Ayer ___ muy nerviosa, pero después ___ bien."',
      mission:'Conta onde você esteve e como estava emocionalmente nos últimos 7 dias.',
      curiosity:'Família: estar→estuve, tener→tuve, andar→anduve. Padrão UV!',
      pron:'es-TU-veh (tônica em TU)', emo:'🗺️' },
    { verb:'ESTAR', tense:'futuro', label:'Futuro', emoji:'🌅', level:'A2', xp:40,
      tagline:'ESTARÉ — regular! Boa notícia!',
      explain:'ESTAR no futuro é COMPLETAMENTE REGULAR! Infinitivo + terminações normais.',
      struct:'estar + -é/-ás/-á/-emos/-éis/-án',
      conjBase:'estaré · estarás · estará\nestaremos · estaréis · estarán',
      phrase:'Pronto estaré lista para hablar español con fluidez.', tr:'Em breve estarei pronta para falar espanhol com fluência.',
      ctx:'Localização futura, estados futuros, condições que vão ocorrer.',
      mem:'ESTARÉ = ESTAR + É. Regular! Diferente de TENER (tendré).',
      err:'SERÁS (identidade) ≠ ESTARÁS (estado temporário futuro).',
      challenge:'Complete: "La próxima semana ___ de vacaciones."',
      mission:'Planeja como você estará em 3 meses: estado emocional, localização.',
      curiosity:'"¿Dónde estará María?" = "Onde será que a Maria está?" — dúvida elegante!',
      pron:'es-ta-RÉ (acento na última)', emo:'🌅' },
    { verb:'ESTAR', tense:'subjuntivo', label:'Subjuntivo', emoji:'✨', level:'B1', xp:60,
      tagline:'ESTÉ — o estado dos sonhos!',
      explain:'Subjuntivo de ESTAR: ESTÉ, ESTÉS… com acento nas formas singulares e terceira plural.',
      struct:'que + esté/estés/esté/estemos/estéis/estén (com acentos!)',
      conjBase:'esté · estés · esté\nestemos · estéis · estén',
      phrase:'Espero que estés bien dondequiera que estés.', tr:'Espero que você esteja bem onde quer que esteja.',
      ctx:'Desejos sobre o estado de alguém, esperanças de bem-estar.',
      mem:'ESTÉ com acento = subjuntivo. ESTE sem acento = pronome demonstrativo.',
      err:'"Espero que estás bien" ❌ → "Espero que estés bien" ✓',
      challenge:'Complete: "Ojalá todos ___ contentos con los resultados."',
      mission:'Escreva mensagens carinhosas usando "Espero que estés…" para 3 pessoas.',
      curiosity:'"Dondequiera que estés" aparece em músicas e poemas. O subjuntivo como poesia!',
      pron:'es-TÉH (acento na sílaba TE)', emo:'✨' },
    { verb:'ESTAR', tense:'condicional', label:'Condicional', emoji:'🌈', level:'B1', xp:70,
      tagline:'ESTARÍA — regular e melódico!',
      explain:'Condicional de ESTAR é REGULAR: ESTAR + ía. Para hipóteses sobre estados.',
      struct:'estar + -ía/-ías/-ía/-íamos/-íais/-ían',
      conjBase:'estaría · estarías · estaría\nestaríamos · estaríais · estarían',
      phrase:'Si practicara todos los días, estaría mucho más segura.', tr:'Se eu praticasse todos os dias, estaria muito mais segura.',
      ctx:'Hipóteses sobre estados, pedidos educados, sonhos.',
      mem:'ESTARÍA = ESTAR + ÍA. Melódico: es-ta-RÍ-a.',
      err:'"Si estaría lista" ❌ → "Si estuviera lista, estaría mejor" ✓',
      challenge:'Complete: "Si viviera en México, ___ rodeada de cultura increíble."',
      mission:'Se você falasse espanhol perfeitamente hoje, como estaria diferente? Use "estaría" 5 vezes.',
      curiosity:'"¿Estaría disponible mañana?" — condicional para pedidos educados.',
      pron:'es-ta-RÍ-a (4 sílabas)', emo:'🌈' },
    { verb:'ESTAR', tense:'imperativo', label:'Imperativo', emoji:'💪', level:'A2', xp:50,
      tagline:'¡ESTÁ tranquilo! — acento que faz diferença!',
      explain:'Imperativo de ESTAR: ESTÁ (com acento!) — muito usado em expressões de conselho.',
      struct:'(tú): está✦ | (usted): esté | (nosotros): estemos | (ustedes): estén',
      conjBase:'está (tú)✦ · esté (Ud.)\nestemos (nos.) · estén (Uds.)',
      phrase:'¡Está tranquilo! Todo va a salir bien.', tr:'Fica tranquilo! Vai dar tudo certo.',
      ctx:'Estado emocional, conselhos: ¡Está tranquilo!, ¡Está seguro!, ¡Estate atento!',
      mem:'ESTÁ com acento = imperativo. ESTA sem acento = pronome demonstrativo feminino.',
      err:'ESTÁ ✓ com acento (imperativo) ≠ ESTA sem acento (pronome). O acento é obrigatório!',
      challenge:'Dê 3 conselhos a um amigo ansioso usando o imperativo de ESTAR.',
      mission:'Crie 5 frases para motivar alguém usando imperativo de ESTAR + adjetivo.',
      curiosity:'"Estate quieto/a" usa a forma reflexiva do imperativo — também muito usada!',
      pron:'es-TÁ (acento na última)', emo:'💪' },
  ],

  gustar: [
    { verb:'GUSTAR', tense:'infinitivo', label:'Infinitivo', emoji:'❤️', level:'A1', xp:10,
      tagline:'O verbo ao contrário — e o mais usado do espanhol!',
      explain:'GUSTAR funciona ao contrário: o que você GOSTA é o SUJEITO gramatical. "Me gusta la música" = "A música me agrada". Mude a perspectiva e tudo faz sentido!',
      struct:'IOP (me/te/le/nos/os/les) + gusta (sing.) / gustan (plural)',
      conjBase:'gustar',
      phrase:'Me suele gustar descubrir cosas nuevas cada día.', tr:'Costumo gostar de descobrir coisas novas a cada dia.',
      ctx:'Com modais: me suele gustar, puede gustarme, va a gustarme…',
      mem:'GUSTAR = "agradar". Algo ME agrada = algo ME gusta. Mude o ponto de vista!',
      err:'"Me gusto el café" ❌ — sujeito é "el café" (singular) → "Me gusta el café" ✓',
      challenge:'Diga 3 coisas de que você gosta usando "me gusta / me gustan".',
      mission:'Liste 5 gostos pessoais: 2 com singular (me gusta) e 3 com plural (me gustan).',
      curiosity:'GUSTAR vem do latim "gustare" (provar, saborear) — a ideia de deixar um sabor bom!',
      pron:'gus-TAR (sílaba final tônica)', emo:'❤️' },
    { verb:'GUSTAR', tense:'presente', label:'Presente', emoji:'😍', level:'A1', xp:20,
      tagline:'Me gusta / me gustan — dois verbos que valem por mil!',
      explain:'GUSTAR no presente tem apenas GUSTA (singular ou infinitivo) e GUSTAN (plural). O pronome (me/te/le…) muda para indicar QUEM gosta.',
      struct:'IOP + gusta (sing./inf.) | IOP + gustan (plural)',
      conjBase:'gusta (sing./inf.) · gustan (plural)\nme/te/le/nos/os/les + gusta ou gustan',
      phrase:'Me gusta el español. Me gustan los viajes y las personas.', tr:'Gosto de espanhol. Gosto de viagens e de pessoas.',
      ctx:'Para expressar preferências e gostos. Singular/infinitivo: gusta. Plural: gustan.',
      mem:'Foco no OBJETO: "El español" (singular) → GUSTA. "Los libros" (plural) → GUSTAN.',
      err:'"Me gustan el español" ❌ → "Me gusta el español" ✓  |  "Me gusta los libros" ❌ → "Me gustan" ✓',
      challenge:'Complete: "¿Te ___ el café? A mí me ___ los cafés latinos."',
      mission:'Escreva 5 gostos pessoais alternando gusta e gustan. Seja honesta!',
      curiosity:'Pode enfatizar: "A MÍ me gusta" ou "A TI te gusta" — pronome tônico reforça quem gosta!',
      pron:'gus-TA / gus-TAN (tônica sempre na última)', emo:'😍' },
    { verb:'GUSTAR', tense:'passado', label:'Passado', emoji:'😊', level:'A2', xp:30,
      tagline:'Me gustó / me gustaron — reação a uma experiência!',
      explain:'Pretérito de GUSTAR: GUSTÓ (singular/infinitivo) e GUSTARON (plural). Para reações a experiências pontuais passadas.',
      struct:'IOP + gustó (sing./inf.) | IOP + gustaron (plural)',
      conjBase:'gustó (sing./inf.) · gustaron (plural)\nme/te/le/nos/os/les + gustó ou gustaron',
      phrase:'¿Te gustó la película? A mí me gustaron todos los actores.', tr:'Você gostou do filme? Eu gostei de todos os atores.',
      ctx:'Reação a experiência pontual: ¿Te gustó?, Me gustó el viaje, No me gustó el hotel…',
      mem:'GUSTÓ (acento!) = uma coisa que te agradou. GUSTARON = várias. Só 2 formas!',
      err:'"Me gusté la comida" ❌ → "Me gustó la comida" ✓',
      challenge:'Pergunte sobre 3 experiências recentes usando "¿Te gustó/gustaron?"',
      mission:'Escreva sobre sua última viagem usando gustó e gustaron.',
      curiosity:'GUSTÓ (acento no Ó) diferencia do presente GUSTO. O acento é o sinal do passado!',
      pron:'gus-TÓ (acento agudo na última)', emo:'😊' },
    { verb:'GUSTAR', tense:'futuro', label:'Futuro', emoji:'🥰', level:'A2', xp:40,
      tagline:'Me gustará — antecipação e entusiasmo!',
      explain:'Futuro de GUSTAR: GUSTARÁ (singular) e GUSTARÁN (plural). Regular! Para expressar expectativas.',
      struct:'IOP + gustará (sing.) | IOP + gustarán (plural)',
      conjBase:'gustará (sing.) · gustarán (plural)\nme/te/le/nos/os/les + gustará ou gustarán',
      phrase:'Te gustará este curso. Estoy segura de que te gustarán los ejercicios.', tr:'Você vai gostar deste curso. Tenho certeza que vai gostar dos exercícios.',
      ctx:'Expectativas, convites, previsões sobre o que vai agradar.',
      mem:'Regular! GUSTAR + á/án. Sem surpresas!',
      err:'"Te va a gustar" ✓ (fala informal) vs "Te gustará" ✓ (mais formal) — ambos corretos!',
      challenge:'Faça 3 convites usando "Te gustará / Te gustarán".',
      mission:'Liste 5 coisas que você acha que vão agradar seus alunos ou pessoas próximas.',
      curiosity:'Na fala, nativos preferem "va a gustar" ao futuro simples. Os dois são corretos!',
      pron:'gus-ta-RÁ (acento na última)', emo:'🥰' },
    { verb:'GUSTAR', tense:'subjuntivo', label:'Subjuntivo', emoji:'🙏', level:'B1', xp:60,
      tagline:'Me guste — desejo que algo te agrade!',
      explain:'Subjuntivo de GUSTAR: GUSTE (singular) e GUSTEN (plural). Após expressões de desejo e esperança.',
      struct:'IOP + que + guste (sing.) | IOP + que + gusten (plural)',
      conjBase:'guste (sing.) · gusten (plural)\nme/te/le/nos/os/les + que + guste ou gusten',
      phrase:'Espero que te guste el material. Quiero que les gusten las actividades.', tr:'Espero que você goste do material. Quero que eles gostem das atividades.',
      ctx:'Desejos sobre gostos de outras pessoas, esperanças.',
      mem:'Subjuntivo de GUSTAR = GUSTE. Apenas uma vogal muda: A→E!',
      err:'"Espero que te gusta" ❌ → "Espero que te guste" ✓',
      challenge:'Complete: "Preparé esta clase. Espero que ___ les ___ mucho."',
      mission:'Escreva mensagens para 3 alunos usando "Espero que te guste(n)…"',
      curiosity:'"Espero que te gusta" é erro comum — o subjuntivo demonstra domínio da língua!',
      pron:'GUSTE (2 sílabas: gus-teh) | GUSTEN (3: gus-ten)', emo:'🙏' },
    { verb:'GUSTAR', tense:'condicional', label:'Condicional', emoji:'💝', level:'B1', xp:70,
      tagline:'Me gustaría — o desejo educado mais famoso!',
      explain:'"¿Te gustaría…?" é uma das frases mais usadas para convites elegantes. GUSTARÍA/GUSTARÍAN são regulares.',
      struct:'IOP + gustaría (sing.) | IOP + gustarían (plural)',
      conjBase:'gustaría (sing.) · gustarían (plural)\nme/te/le/nos/os/les + gustaría ou gustarían',
      phrase:'Me gustaría hablar español como una nativa. ¿A ti qué te gustaría lograr?', tr:'Gostaria de falar espanhol como nativa. O que você gostaria de conquistar?',
      ctx:'Desejos hipotéticos, convites elegantes, sonhos.',
      mem:'GUSTARÍA = GUSTAR + ÍA. Regular. "Me gustaría" = o "eu gostaria" mais elegante!',
      err:'"gustaría" sem acento no Í ❌ — a vogal Í SEMPRE leva acento em -ía.',
      challenge:'Faça 3 convites elegantes usando "¿Te gustaría…?" + infinitivo.',
      mission:'Sua lista de desejos em espanhol: "Me gustaría + infinitivo" (5 sonhos reais).',
      curiosity:'"¿Le gustaría un café?" é a frase de convite mais elegante do mundo hispânico!',
      pron:'gus-ta-RÍ-a (4 sílabas)', emo:'💝' },
    { verb:'GUSTAR', tense:'imperativo', label:'Expr. Imperativa', emoji:'🎁', level:'A2', xp:50,
      tagline:'¡Que te guste! — bons votos em espanhol!',
      explain:'GUSTAR não tem imperativo direto natural. "¡Que te guste!" (QUE + subjuntivo) é a forma carinhosa e natural de desejar que algo agrade.',
      struct:'¡Que + IOP + guste! (sing.) | ¡Que + IOP + gusten! (plural)',
      conjBase:'¡Que te guste! (sing.)\n¡Que te gusten! (plural)',
      phrase:'¡Que te guste mucho el español! ¡A disfrutar!', tr:'Que você goste muito do espanhol! Aproveite!',
      ctx:'Bons votos, despedidas carinhosas, desejo que algo agrade alguém.',
      mem:'"¡Que te guste!" = "Que você goste!" — sempre com QUE + subjuntivo.',
      err:'"¡Gústate!" ❌ — não existe → "¡Que te guste!" ✓',
      challenge:'Escreva 3 despedidas carinhosas para alunos usando "¡Que te guste(n)…!"',
      mission:'Crie mensagens de encerramento de aula com "¡Que os guste la tarea!"',
      curiosity:'"¡Buen provecho!" e "¡Que te guste la comida!" — GUSTAR até na culinária hispânica!',
      pron:'que te GUS-te (GUS é tônico)', emo:'🎁' },
  ],

  doler: [
    { verb:'DOLER', tense:'infinitivo', label:'Infinitivo', emoji:'🤕', level:'A1', xp:10,
      tagline:'O verbo da dor — e não dói aprender!',
      explain:'DOLER funciona igual a GUSTAR: o que DÓI é o sujeito. "Me duele la cabeza" = "A cabeça me dói". Também irregular: DOL→DUEL quando tônico!',
      struct:'IOP (me/te/le…) + duele (sing.) / duelen (plural)',
      conjBase:'doler',
      phrase:'No quiero doler a nadie con mis palabras.', tr:'Não quero magoar ninguém com minhas palavras.',
      ctx:'Com modais: puede dolerme, va a dolerle, suele dolerme…',
      mem:'DOLER = mesmo padrão de GUSTAR: quem sente é o IOP, o que dói é o sujeito.',
      err:'"Yo duelo" ❌ — DOLER não se usa na 1ª pessoa direta → "Me duele" ✓',
      challenge:'Diga 3 coisas que doem em você hoje usando "me duele/me duelen".',
      mission:'Pratique descrever sintomas em espanhol — útil em viagens e consultas médicas!',
      curiosity:'DOLER é o verbo que os médicos mais esperam saber! "¿Dónde le duele?" — ouro nas viagens.',
      pron:'do-LER (infinitivo regular, acento na última)', emo:'🤕' },
    { verb:'DOLER', tense:'presente', label:'Presente', emoji:'😣', level:'A1', xp:20,
      tagline:'Me duele / me duelen — o verbo da consulta!',
      explain:'DOLER no presente é irregular: radical muda para DUEL- quando tônico. Na prática: DUELE e DUELEN com os pronomes me/te/le…',
      struct:'IOP + duele (sing.) | IOP + duelen (plural)',
      conjBase:'duele (sing.) · duelen (plural)\nme/te/le/nos/os/les + duele ou duelen',
      phrase:'¿Te duele la cabeza? A mí me duelen los pies después de caminar.', tr:'Você está com dor de cabeça? Eu estou com os pés doendo.',
      ctx:'Dores físicas, desconfortos, partes do corpo.',
      mem:'DUELE com UE = irregularidade. Como PODER (puedo), QUERER (quiero). O→UE quando tônico!',
      err:'"Me duelo la cabeza" ❌ → "Me duele la cabeza" ✓ (singular)',
      challenge:'Complete: "Hoy me ___ la espalda y me ___ los ojos de tanto leer."',
      mission:'Descreva sintomas em espanhol como se estivesse num consultório médico.',
      curiosity:'DUELE tem a mesma irregularidade de VOLVER (vuelvo), PODER (puedo), DORMIR (duerme).',
      pron:'DUEL-eh (2 sílabas — o UE é ditongo!)', emo:'😣' },
    { verb:'DOLER', tense:'passado', label:'Passado', emoji:'🩹', level:'A2', xp:30,
      tagline:'Me dolió — regular no passado!',
      explain:'No passado, DOLER é REGULAR — sem ditongo UE! DOLIÓ (singular) e DOLIERON (plural).',
      struct:'IOP + dolió (sing.) | IOP + dolieron (plural)',
      conjBase:'dolió (sing.) · dolieron (plural)\nme/te/le/nos/os/les + dolió ou dolieron',
      phrase:'Me dolió mucho la cabeza ayer. Le dolieron las piernas después del partido.', tr:'Tive muita dor de cabeça ontem. As pernas doeram depois do jogo.',
      ctx:'Dores que você teve no passado, para contar experiências físicas.',
      mem:'No passado, DOLER volta ao regular: DOLIÓ sem UE. O passado "corrige" a irregularidade!',
      err:'"Me duelió" ❌ — no passado não tem ditongo → "Me dolió" ✓',
      challenge:'Conta um momento em que você sentiu dor física usando dolió/dolieron.',
      mission:'Descreva sua última doença ou cansaço físico em espanhol.',
      curiosity:'Verbos O→UE só têm a irregularidade quando a raiz é tônica. No passado, a tonicidade vai para a terminação — daí o O volta!',
      pron:'do-lió (acento agudo no Ó)', emo:'🩹' },
    { verb:'DOLER', tense:'futuro', label:'Futuro', emoji:'⚠️', level:'A2', xp:40,
      tagline:'Me dolerá — avisos e prognósticos!',
      explain:'Futuro de DOLER: DOLERÁ (singular) e DOLERÁN (plural). Regular! Para prever dores ou avisar sobre desconforto.',
      struct:'IOP + dolerá (sing.) | IOP + dolerán (plural)',
      conjBase:'dolerá (sing.) · dolerán (plural)\nme/te/le/nos/os/les + dolerá ou dolerán',
      phrase:'Si no estiras después del ejercicio, te dolerán los músculos mañana.', tr:'Se você não alongar depois do exercício, vai sentir dor nos músculos amanhã.',
      ctx:'Prognósticos, avisos, consequências físicas futuras.',
      mem:'DOLERÁ = doler + á. Regular! A irregularidade UE não aparece no futuro.',
      err:'"me duelirá" ❌ → "me dolerá" ✓',
      challenge:'Dê 3 avisos de saúde usando "Si no…, te dolerá/dolerán…"',
      mission:'Crie recomendações de saúde para alunos viajantes em espanhol.',
      curiosity:'"Le dolerá la cabeza" = "Deve estar com dor de cabeça" — futuro especulativo!',
      pron:'do-le-RÁ (3 sílabas, acento na última)', emo:'⚠️' },
    { verb:'DOLER', tense:'subjuntivo', label:'Subjuntivo', emoji:'🙌', level:'B1', xp:60,
      tagline:'Me duela — desejando que a dor passe!',
      explain:'Subjuntivo de DOLER: DUELA (sing.) e DUELAN (plural). A irregularidade UE volta porque a raiz é tônica!',
      struct:'IOP + que + duela (sing.) | IOP + que + duelan (plural)',
      conjBase:'duela (sing.) · duelan (plural)\nme/te/le/nos/os/les + que + duela ou duelan',
      phrase:'Espero que no te duela mucho. ¡Que te mejores pronto!', tr:'Espero que não doa muito. Melhore logo!',
      ctx:'Desejos sobre a dor de outros, esperanças de recuperação.',
      mem:'Subjuntivo de DOLER = DUELA (com UE, raiz tônica). Mesmo padrão do presente!',
      err:'"Espero que te duele" ❌ → "Espero que te duela" ✓',
      challenge:'Escreva 3 mensagens de apoio usando "Espero que no te duela…"',
      mission:'Crie mensagens de recuperação para situações reais (pós-exercício, cirurgia).',
      curiosity:'"Que no te duela nada" (Que nada doa em você) é uma bênção muito usada no mundo hispânico!',
      pron:'DUEL-ah (2 sílabas, UE é ditongo)', emo:'🙌' },
    { verb:'DOLER', tense:'condicional', label:'Condicional', emoji:'💊', level:'B1', xp:70,
      tagline:'Me dolería — empatia e hipóteses!',
      explain:'Condicional de DOLER: DOLERÍA (sing.) e DOLERÍAN (plural). Regular — sem ditongo UE.',
      struct:'IOP + dolería (sing.) | IOP + dolerían (plural)',
      conjBase:'dolería (sing.) · dolerían (plural)\nme/te/le/nos/os/les + dolería ou dolerían',
      phrase:'Si cayera así, me dolería muchísimo. ¿A ti no te dolería?', tr:'Se eu caísse assim, doeria muito. Para você, não doeria?',
      ctx:'Hipóteses sobre dor, empatia, situações imaginárias.',
      mem:'DOLERÍA = doler + ía. Regular, sem ditongo. O condicional também "corrige" a irregularidade!',
      err:'"me duelería" ❌ → "me dolería" ✓',
      challenge:'Expresse empatia: "Si estuviera en tu lugar, me dolería…"',
      mission:'Escreva 3 situações hipotéticas: "me dolería si…"',
      curiosity:'"Me dolería mucho" também expressa decepção: "Me dolería que no vinieras" = ficaria magoada!',
      pron:'do-le-RÍ-a (4 sílabas)', emo:'💊' },
    { verb:'DOLER', tense:'imperativo', label:'Expr. Imperativa', emoji:'🫂', level:'A2', xp:50,
      tagline:'¡Que no te duela! — compaixão em espanhol!',
      explain:'DOLER não tem imperativo direto. "¡Que no te duela!" (subjuntivo + QUE) é a expressão carinhosa e natural.',
      struct:'¡Que + IOP + no + duela! (sing.) | ¡Que te mejores! (expressão relacionada)',
      conjBase:'¡Que no te duela! (sing.)\n¡Que no te duelan! (plural)',
      phrase:'¡Que no te duela! ¡Que te mejores muy pronto!', tr:'Que não doa! Melhore logo!',
      ctx:'Compaixão, apoio, cuidado com alguém que está sentindo dor.',
      mem:'"¡Que no te duela!" — fórmula completa de carinho. Memorize como expressão!',
      err:'"¡No duelas!" ❌ → "¡Que no te duela!" ✓',
      challenge:'Escreva 3 mensagens de conforto para alguém usando "¡Que no te…!"',
      mission:'Crie frases de apoio em espanhol para dor física e emocional.',
      curiosity:'"¡Que te mejores!" (Melhore logo!) é outra expressão carinhosa. Subjuntivo = afeto!',
      pron:'que no te DUEL-ah (DUELA é a sílaba tônica)', emo:'🫂' },
  ],

  molestar: [
    { verb:'MOLESTAR', tense:'infinitivo', label:'Infinitivo', emoji:'😤', level:'A1', xp:10,
      tagline:'O verbo do incômodo — também ao contrário!',
      explain:'MOLESTAR funciona como GUSTAR: o que te INCOMODA é o sujeito. "O barulho me incomoda" → "Me molesta el ruido". Regular — sem irregularidades!',
      struct:'IOP (me/te/le…) + molesta (sing.) / molestan (plural)',
      conjBase:'molestar',
      phrase:'No quiero molestar a nadie con mis preguntas.', tr:'Não quero incomodar ninguém com minhas perguntas.',
      ctx:'Com modais: me suele molestar, puede molestarme, va a molestarle…',
      mem:'MOLESTAR = "incomodar". Algo ME incomoda = algo ME molesta. Padrão do grupo GUSTAR!',
      err:'"Me molesto el ruido" ❌ → "Me molesta el ruido" ✓ (ruido é singular)',
      challenge:'Diga 3 coisas que te incomodam usando "me molesta / me molestan".',
      mission:'Pratique expressar o que te incomoda em espanhol — útil em hotéis e viagens!',
      curiosity:'MOLESTAR em espanhol = "incomodar". Cuidado: não tem o sentido negativo em inglês!',
      pron:'mo-les-TAR (acento na última)', emo:'😤' },
    { verb:'MOLESTAR', tense:'presente', label:'Presente', emoji:'🙄', level:'A1', xp:20,
      tagline:'Me molesta / me molestan — direto e honesto!',
      explain:'MOLESTAR no presente é completamente regular e tipo gustar. MOLESTA (singular/infinitivo) e MOLESTAN (plural).',
      struct:'IOP + molesta (sing./inf.) | IOP + molestan (plural)',
      conjBase:'molesta (sing./inf.) · molestan (plural)\nme/te/le/nos/os/les + molesta ou molestan',
      phrase:'Me molesta el ruido. Me molestan las interrupciones cuando hablo.', tr:'O barulho me incomoda. As interrupções me incomodam quando falo.',
      ctx:'Expressar o que te incomoda: situações, comportamentos, coisas.',
      mem:'MOLESTA (sing.) / MOLESTAN (plural) — exatamente como GUSTA/GUSTAN!',
      err:'"Me molestan el ruido" ❌ → "Me molesta el ruido" ✓ (singular)',
      challenge:'Complete: "Le ___ la impuntualidad. A nosotros nos ___ las mentiras."',
      mission:'Liste 5 coisas que te incomodam em espanhol — seja honesta!',
      curiosity:'Em espanhol de negócios: "¿Le molesta si…?" = "Você se importa se…?" — ótimo para educação!',
      pron:'mo-LES-ta / mo-LES-tan (tônica na penúltima)', emo:'🙄' },
    { verb:'MOLESTAR', tense:'passado', label:'Passado', emoji:'😒', level:'A2', xp:30,
      tagline:'Me molestó — incômodo que já passou!',
      explain:'Passado de MOLESTAR: MOLESTÓ (singular) e MOLESTARON (plural). Regular!',
      struct:'IOP + molestó (sing.) | IOP + molestaron (plural)',
      conjBase:'molestó (sing.) · molestaron (plural)\nme/te/le/nos/os/les + molestó ou molestaron',
      phrase:'Me molestó mucho su comentario ayer. ¿A ti te molestaron sus palabras?', tr:'O comentário dele me incomodou muito ontem. As palavras dele te incomodaram?',
      ctx:'Incômodos passados pontuais, situações que te irritaram.',
      mem:'MOLESTÓ (acento!) = singular passado. MOLESTARON = plural. Padrão regular -AR!',
      err:'"Me molestaba su comentario ayer" para ação pontual ❌ → "Me molestó" ✓',
      challenge:'Conta uma situação em que algo te incomodou usando molestó/molestaron.',
      mission:'Descreva 3 situações do passado que te incomodaram em espanhol.',
      curiosity:'Expressar emoções negativas passadas em espanhol é parte da comunicação adulta e assertiva!',
      pron:'mo-les-TÓ (acento agudo no Ó final)', emo:'😒' },
    { verb:'MOLESTAR', tense:'futuro', label:'Futuro', emoji:'⚡', level:'A2', xp:40,
      tagline:'Me molestará — prevenção e limites!',
      explain:'Futuro de MOLESTAR: MOLESTARÁ (singular) e MOLESTARÁN (plural). Regular e útil para estabelecer limites!',
      struct:'IOP + molestará (sing.) | IOP + molestarán (plural)',
      conjBase:'molestará (sing.) · molestarán (plural)\nme/te/le/nos/os/les + molestará ou molestarán',
      phrase:'Si sigues así, te molestará la falta de progreso. ¡Practica cada día!', tr:'Se continuar assim, a falta de progresso vai te incomodar. Pratique todo dia!',
      ctx:'Previsões sobre incômodos futuros, limites, consequências.',
      mem:'MOLESTARÁ = molestar + á. Regular! Mesmo padrão de GUSTARÁ.',
      err:'"molesturá" ❌ → "molestará" ✓ (infinitivo completo + terminação)',
      challenge:'Antecipe 3 situações de incômodo usando "te molestará/molestarán si…"',
      mission:'Estabeleça 3 limites pessoais em espanhol usando molestará.',
      curiosity:'"¿Le molestará si abro la ventana?" — fórmula educada para perguntar permissão!',
      pron:'mo-les-ta-RÁ (4 sílabas, acento na última)', emo:'⚡' },
    { verb:'MOLESTAR', tense:'subjuntivo', label:'Subjuntivo', emoji:'🤝', level:'B1', xp:60,
      tagline:'Me moleste — pedidos e sensibilidades!',
      explain:'Subjuntivo de MOLESTAR: MOLESTE (sing.) e MOLESTEN (plural). Para desejos e pedidos sobre incômodos.',
      struct:'IOP + que + moleste (sing.) | IOP + que + molesten (plural)',
      conjBase:'moleste (sing.) · molesten (plural)\nme/te/le/nos/os/les + que + moleste ou molesten',
      phrase:'Espero que no te moleste si te hago algunas preguntas personales.', tr:'Espero que não te incomode se eu te fizer algumas perguntas pessoais.',
      ctx:'Pedidos de permissão, desejos sobre reações de outros, sensibilidade social.',
      mem:'MOLESTE = molesta → moleste. A→E no subjuntivo, como sempre!',
      err:'"Espero que no te molesta" ❌ → "Espero que no te moleste" ✓',
      challenge:'Complete: "Ojalá no le ___ mi sugerencia al director."',
      mission:'Pratique pedir permissão em espanhol usando "Espero que no te moleste…"',
      curiosity:'"¿Te molesta si…?" é a forma mais natural de pedir permissão em espanhol informal!',
      pron:'mo-LES-teh (tônica na sílaba LES)', emo:'🤝' },
    { verb:'MOLESTAR', tense:'condicional', label:'Condicional', emoji:'🎭', level:'B1', xp:70,
      tagline:'Me molestaría — limite hipotético e educação!',
      explain:'Condicional de MOLESTAR: MOLESTARÍA (sing.) e MOLESTARÍAN (plural). Regular e muito usado para pedidos educados.',
      struct:'IOP + molestaría (sing.) | IOP + molestarían (plural)',
      conjBase:'molestaría (sing.) · molestarían (plural)\nme/te/le/nos/os/les + molestaría ou molestarían',
      phrase:'¿Te molestaría si cambio la fecha de la clase? Necesito reorganizarme.', tr:'Você se importaria se eu mudar a data da aula? Preciso me reorganizar.',
      ctx:'Pedidos educados, hipóteses sobre reações, situações imaginárias.',
      mem:'MOLESTARÍA = molestar + ía. Regular! A chave da educação formal em espanhol.',
      err:'"Si molestaría" ❌ → "Si molestara, lo diría" ✓',
      challenge:'Peça permissão de forma ultra-educada usando "¿Le molestaría si…?"',
      mission:'Crie 3 pedidos educados para situações profissionais usando molestaría.',
      curiosity:'"¿Le molestaría…?" é a fórmula mais educada do espanhol para pedir permissão formal!',
      pron:'mo-les-ta-RÍ-a (5 sílabas, acento em RÍ)', emo:'🎭' },
    { verb:'MOLESTAR', tense:'imperativo', label:'Imperativo', emoji:'🚫', level:'A2', xp:50,
      tagline:'No molestes — assertividade direta!',
      explain:'Imperativo de MOLESTAR: MOLESTA (tú) afirmativo, NO MOLESTES (negativo). Útil para assertividade!',
      struct:'(tú) af.: molesta | (tú) neg.: ¡No molestes! | (usted): moleste / no moleste',
      conjBase:'molesta (tú) · no molestes (tú neg.)\nmoleste (Ud.) · no moleste (Ud. neg.)',
      phrase:'¡No me molestes mientras estudio! Necesito concentración.', tr:'Não me perturbe enquanto estudo! Preciso de concentração.',
      ctx:'Pedidos diretos, assertividade, estabelecer limites claros.',
      mem:'"No molestes" = imperativo negativo → usa subjuntivo! moles-TES (com S = subjuntivo TÚ)',
      err:'"No molesta" ❌ (imperativo neg. de TÚ) → "¡No molestes!" ✓',
      challenge:'Dê 3 instruções de respeito para uma turma usando o imperativo de MOLESTAR.',
      mission:'Pratique comunicação assertiva em espanhol com "Por favor, no molestes…"',
      curiosity:'"¡No molestes!" também é expressão coloquial para "Para de ser chato/a!" — muito usada!',
      pron:'no mo-LES-tes (acento na sílaba LES)', emo:'🚫' },
  ],

  apetecer: [
    { verb:'APETECER', tense:'infinitivo', label:'Infinitivo', emoji:'😋', level:'A1', xp:10,
      tagline:'O verbo da vontade e do apetite!',
      explain:'APETECER funciona como GUSTAR: o que você tem vontade é o sujeito. "Me apetece un café" = "Um café me apetece". Muito usado para comida, atividades, planos!',
      struct:'IOP (me/te/le…) + apetece (sing.) / apetecen (plural)',
      conjBase:'apetecer',
      phrase:'Me suele apetecer un café con leche por las mañanas.', tr:'Costumo ter vontade de um café com leite nas manhãs.',
      ctx:'Para expressar desejo por comida, bebida, atividades, planos.',
      mem:'APETECER = "ter vontade de". Algo ME apetece = algo ME dá vontade. Grupo GUSTAR!',
      err:'"Me apetezco un café" ❌ → "Me apetece un café" ✓',
      challenge:'Diga 3 coisas que você tem vontade agora usando "me apetece / me apetecen".',
      mission:'Pratique expressar desejos gastronômicos e de lazer em espanhol.',
      curiosity:'APETECER vem do latim "appetere" (ter apetite por). Raiz de "apetite"!',
      pron:'a-pe-te-SER (o C antes de E/I soa como S na América Latina)', emo:'😋' },
    { verb:'APETECER', tense:'presente', label:'Presente', emoji:'🍕', level:'A1', xp:20,
      tagline:'Me apetece — vontade do momento!',
      explain:'APETECER no presente: APETECE (singular/infinitivo) e APETECEN (plural). Para expressar desejos e vontades do momento.',
      struct:'IOP + apetece (sing./inf.) | IOP + apetecen (plural)',
      conjBase:'apetece (sing./inf.) · apetecen (plural)\nme/te/le/nos/os/les + apetece ou apetecen',
      phrase:'¿Te apetece un café? A mí me apetecen unas tapas.', tr:'Você tem vontade de um café? Eu estou com vontade de umas tapas.',
      ctx:'Comida, bebida, atividades, planos espontâneos do momento.',
      mem:'APETECE (sing.) / APETECEN (plural). A vontade manda!',
      err:'"Me apetecen un café" ❌ → "Me apetece un café" ✓ (singular)',
      challenge:'Complete: "¿Te ___ salir esta noche? A mí me ___ las películas."',
      mission:'Liste o que te apetece agora: comida, atividade, conversa — em espanhol!',
      curiosity:'"¿Te apetece?" é mais comum na Espanha. Na América Latina, preferem "¿Tienes ganas de…?"',
      pron:'a-pe-TE-se (tônica na penúltima)', emo:'🍕' },
    { verb:'APETECER', tense:'passado', label:'Passado', emoji:'🍽️', level:'A2', xp:30,
      tagline:'Me apeteció — vontade que você teve!',
      explain:'Passado de APETECER: APETECIÓ (singular) e APETECIERON (plural). Regular!',
      struct:'IOP + apeteció (sing.) | IOP + apetecieron (plural)',
      conjBase:'apeteció (sing.) · apetecieron (plural)\nme/te/le/nos/os/les + apeteció ou apetecieron',
      phrase:'Ayer me apeteció mucho una paella. ¿A ti te apetecieron los postres?', tr:'Ontem eu estava com muita vontade de paella. E você, teve vontade das sobremesas?',
      ctx:'Vontades que você teve no passado, para contar experiências.',
      mem:'APETECIÓ (acento!) = singular passado. APETECIERON = plural. Regular -ER!',
      err:'"Me apeticó" ❌ — manter o radical APETEC- → "Me apeteció" ✓',
      challenge:'Conta 3 coisas que você teve vontade de comer/fazer esta semana.',
      mission:'Descreva suas vontades e desejos de ontem usando apeteció/apetecieron.',
      curiosity:'O passado de APETECER é regular! Aproveite quando o espanhol facilita a vida.',
      pron:'a-pe-te-sió (acento agudo no Ó)', emo:'🍽️' },
    { verb:'APETECER', tense:'futuro', label:'Futuro', emoji:'🗓️', level:'A2', xp:40,
      tagline:'Me apetecerá — planos e expectativas!',
      explain:'Futuro de APETECER: APETECERÁ (singular) e APETECERÁN (plural). Regular!',
      struct:'IOP + apetecerá (sing.) | IOP + apetecerán (plural)',
      conjBase:'apetecerá (sing.) · apetecerán (plural)\nme/te/le/nos/os/les + apetecerá ou apetecerán',
      phrase:'Después de tanto ejercicio, seguro que te apetecerá un buen descanso.', tr:'Depois de tanto exercício, com certeza você vai querer um bom descanso.',
      ctx:'Previsões sobre desejos futuros, planejamento de experiências.',
      mem:'APETECERÁ = apetecer + á. Infinitivo completo + terminação do futuro!',
      err:'"apetecirá" ❌ → "apetecerá" ✓ (raiz completa -ER + á)',
      challenge:'Diga o que vai te apetecer depois de uma aula longa.',
      mission:'Planeja o que vai te apetecer neste fim de semana em espanhol.',
      curiosity:'"¿Te apetecerá un vino más tarde?" — o futuro de APETECER para convites elegantes!',
      pron:'a-pe-te-se-RÁ (5 sílabas, acento na última)', emo:'🗓️' },
    { verb:'APETECER', tense:'subjuntivo', label:'Subjuntivo', emoji:'✨', level:'B1', xp:60,
      tagline:'Me apetezca — irregularidade C→ZC!',
      explain:'Subjuntivo de APETECER: APETEZCA, APETEZCAN. Atenção à irregularidade C→ZC antes de A! Verbo em -CER/-CIR.',
      struct:'IOP + que + apetezca (sing.) | IOP + que + apetezcan (plural)',
      conjBase:'apetezca (sing.) · apetezcan (plural)\nme/te/le/nos/os/les + que + apetezca ou apetezcan',
      phrase:'Espero que te apetezca probar la gastronomía local cuando viajes.', tr:'Espero que você queira experimentar a gastronomia local quando viajar.',
      ctx:'Desejos sobre o que outros vão querer, recomendações sobre experiências.',
      mem:'Verbos -CER/-CIR no subjuntivo: APETEZCA, CONOZCA, PAREZCA. C→ZC antes de A/O!',
      err:'"que te apetece" ❌ (presente, não subjuntivo) → "que te apetezca" ✓',
      challenge:'Complete: "Ojalá te ___ explorar nuevos sabores en tu próximo viaje."',
      mission:'Escreva desejos gastronômicos para viagem usando "Espero que te apetezca…"',
      curiosity:'C→ZC: conocer→conozca, aparecer→aparezca, merecer→merezca. Um padrão, muitos verbos!',
      pron:'a-pe-TES-ka (tônica em TES)', emo:'✨' },
    { verb:'APETECER', tense:'condicional', label:'Condicional', emoji:'💫', level:'B1', xp:70,
      tagline:'Me apetecería — convite elegante!',
      explain:'Condicional de APETECER: APETECERÍA (sing.) e APETECERÍAN (plural). Regular — para convites elegantes e hipóteses.',
      struct:'IOP + apetecería (sing.) | IOP + apetecerían (plural)',
      conjBase:'apetecería (sing.) · apetecerían (plural)\nme/te/le/nos/os/les + apetecería ou apetecerían',
      phrase:'¿Te apetecería tomar algo después de la clase? Conozco un lugar increíble.', tr:'Você teria vontade de tomar algo depois da aula? Conheço um lugar incrível.',
      ctx:'Convites elegantes, hipóteses sobre desejos, situações imaginárias.',
      mem:'APETECERÍA = apetecer + ía. Regular! O convite mais elegante em espanhol.',
      err:'"Si apetecería" ❌ → "Si apeteciera, iría" ✓',
      challenge:'Faça 3 convites elegantes usando "¿Te apetecería…?"',
      mission:'Crie convites em espanhol para diferentes situações sociais usando apetecería.',
      curiosity:'"¿Te apetecería acompañarme?" é um convite extremamente sofisticado!',
      pron:'a-pe-te-se-RÍ-a (6 sílabas, acento em RÍ)', emo:'💫' },
    { verb:'APETECER', tense:'imperativo', label:'Expr. Imperativa', emoji:'🎊', level:'A2', xp:50,
      tagline:'¡Que te apetezca! — desejando vontade!',
      explain:'APETECER não tem imperativo direto natural. "¡Que te apetezca!" é a expressão desiderativa — como GUSTAR e DOLER.',
      struct:'¡Que + IOP + apetezca! (sing.) | ¡Que + IOP + apetezcan! (plural)',
      conjBase:'¡Que te apetezca! (sing.)\n¡Que te apetezcan! (plural)',
      phrase:'¡Que te apetezca mucho la comida! ¡Buen provecho!', tr:'Que você tenha muito apetite! Bom apetite!',
      ctx:'Bons votos gastronômicos, desejos sobre experiências de outros.',
      mem:'"¡Que te apetezca!" — memorize a frase completa, não o verbo isolado!',
      err:'"¡Apetécete!" ❌ → "¡Que te apetezca!" ✓',
      challenge:'Crie 3 saudações gastronômicas para diferentes momentos do dia.',
      mission:'Escreva bons votos em espanhol para viajantes usando APETECER.',
      curiosity:'"¡Que te aproveche!" e "¡Que te apetezca!" são as saudações gastronômicas do espanhol!',
      pron:'que te a-pe-TES-ka (tônica em TES)', emo:'🎊' },
  ],

  levantarse: [
    { verb:'LEVANTARSE', tense:'infinitivo', label:'Infinitivo', emoji:'🌅', level:'A1', xp:10,
      tagline:'O primeiro verbo do dia — e o mais fácil!',
      explain:'LEVANTARSE é um verbo reflexivo: a ação recai sobre o próprio sujeito. O pronome reflexivo (me/te/se/nos/os/se) acompanha sempre e concorda com a pessoa.',
      struct:'Pronome reflexivo + LEVANTAR (conjugado) | LEVANTAR + SE (infinitivo)',
      conjBase:'levantarse',
      phrase:'Me gusta levantarme temprano para estudiar español.', tr:'Gosto de me levantar cedo para estudar espanhol.',
      ctx:'Com modais: quiero levantarme, tengo que levantarme, voy a levantarme…',
      mem:'Reflexivo = a ação volta para o sujeito. "Yo me levanto" = EU me levanto (não levanto outra pessoa).',
      err:'"Yo levantarse" ❌ — o infinitivo usa -SE mas na conjugação o pronome se separa: "Yo me levanto" ✓',
      challenge:'Forme 3 frases com LEVANTARSE usando verbos modais diferentes.',
      mission:'Descreva sua rotina matinal em espanhol começando com levantarse.',
      curiosity:'Verbos reflexivos na rotina: levantarse, ducharse, vestirse, despertarse… todos seguem o mesmo padrão!',
      pron:'le-van-TAR-se (o SE é átono e fica grudado ao infinitivo)', emo:'🌅' },
    { verb:'LEVANTARSE', tense:'presente', label:'Presente', emoji:'⏰', level:'A1', xp:20,
      tagline:'Me levanto — a rotina começa aqui!',
      explain:'LEVANTARSE no presente: o pronome reflexivo (me/te/se/nos/os/se) vai ANTES do verbo conjugado. Completamente regular!',
      struct:'me levanto / te levantas / se levanta / nos levantamos / os levantáis / se levantan',
      conjBase:'me levanto · te levantas · se levanta\nnos levantamos · os levantáis · se levantan',
      phrase:'Me levanto a las siete y empiezo el día con energía.', tr:'Levanto-me às sete e começo o dia com energia.',
      ctx:'Rotina diária, horários, hábitos matinais.',
      mem:'O pronome reflexivo SEMPRE vai antes do verbo: ME levanto, TE levantas, SE levanta.',
      err:'"Yo levanto me" ❌ — pronome ANTES do verbo conjugado → "Yo me levanto" ✓',
      challenge:'Complete: "Mi compañera ___ a las seis. Nosotros ___ más tarde."',
      mission:'Descreva que horas você se levanta e o que faz logo depois.',
      curiosity:'Em espanhol, "Levantarse" e "Levantar algo" são diferentes: ME levanto (reflexivo) vs levanto la mano (transitivo).',
      pron:'me le-VAN-to (tônica em VAN)', emo:'⏰' },
    { verb:'LEVANTARSE', tense:'passado', label:'Pret. Indefinido', emoji:'🛏️', level:'A2', xp:30,
      tagline:'Me levanté — a rotina de ontem!',
      explain:'Pretérito de LEVANTARSE. Regular! Pronome antes do verbo conjugado no passado.',
      struct:'me levanté / te levantaste / se levantó / nos levantamos / os levantasteis / se levantaron',
      conjBase:'me levanté · te levantaste · se levantó\nnos levantamos · os levantasteis · se levantaron',
      phrase:'Ayer me levanté tardísimo. ¡Fue un día caótico desde el principio!', tr:'Ontem me levantei tardíssimo. Foi um dia caótico desde o início!',
      ctx:'Rotina passada, contar sobre manhãs específicas.',
      mem:'ME levanté (acento!), te levantaste, se levantó — padrão regular -AR no passado.',
      err:'"Me levantó tarde" ❌ (levantó = 3ª pessoa) → "Me levanté tarde" ✓ (1ª pessoa)',
      challenge:'Conta como foi sua manhã de ontem usando levantarse no passado.',
      mission:'Descreva a rotina de um dia especial do passado em espanhol.',
      curiosity:'LEVANTAMOS é idêntico no presente e no passado para nosotros em -AR! O contexto diferencia.',
      pron:'me le-van-TÉ (acento agudo no É)', emo:'🛏️' },
    { verb:'LEVANTARSE', tense:'futuro', label:'Futuro', emoji:'🌄', level:'A2', xp:40,
      tagline:'Me levantaré — planos e comprometimentos!',
      explain:'Futuro de LEVANTARSE: regular! Infinitivo levantar + terminações + pronome antes.',
      struct:'me levantaré / te levantarás / se levantará / nos levantaremos / os levantaréis / se levantarán',
      conjBase:'me levantaré · te levantarás · se levantará\nnos levantaremos · os levantaréis · se levantarán',
      phrase:'Mañana me levantaré a las seis para estudiar antes del trabajo.', tr:'Amanhã me levantarei às seis para estudar antes do trabalho.',
      ctx:'Planos e compromissos para o futuro, promessas de rotina.',
      mem:'ME levantaRÉ — pronome ANTES, acento na terminação.',
      err:'Para o futuro perifrástico o pronome vai atrás do infinitivo: "voy a levantarme" ✓',
      challenge:'Faça 3 compromissos sobre sua rotina futura usando levantarse.',
      mission:'Descreva como será sua rotina matinal ideal em espanhol.',
      curiosity:'"voy a levantarme" (fala informal) vs "me levantaré" (mais formal). Ambos corretos!',
      pron:'me le-van-ta-RÉ (acento na última)', emo:'🌄' },
    { verb:'LEVANTARSE', tense:'subjuntivo', label:'Subjuntivo', emoji:'🌙', level:'B1', xp:60,
      tagline:'Me levante — desejos sobre a rotina!',
      explain:'Subjuntivo de LEVANTARSE: regular. Pronome antes do verbo no subjuntivo.',
      struct:'que me levante / te levantes / se levante / nos levantemos / os levantéis / se levanten',
      conjBase:'que me levante · te levantes · se levante\nnos levantemos · os levantéis · se levanten',
      phrase:'El médico recomienda que me levante temprano y haga ejercicio.', tr:'O médico recomenda que eu me levante cedo e faça exercício.',
      ctx:'Recomendações sobre rotina, desejos sobre hábitos de outros.',
      mem:'Subjuntivo regular -AR: levant- + e/es/e/emos/éis/en (com pronome antes!)',
      err:'"El médico recomienda que me levanto" ❌ → "que me levante" ✓',
      challenge:'Complete: "Te recomiendo que ___ más temprano para rendir mejor."',
      mission:'Dê 3 recomendações de rotina para um aluno usando que + subjuntivo.',
      curiosity:'"Es importante que te levantes…" — recomendações de saúde sempre usam subjuntivo!',
      pron:'me le-VAN-te (tônica em VAN)', emo:'🌙' },
    { verb:'LEVANTARSE', tense:'condicional', label:'Condicional', emoji:'💭', level:'B1', xp:70,
      tagline:'Me levantaría — rotina hipotética!',
      explain:'Condicional de LEVANTARSE: regular. Para falar de rotinas imaginárias ou fazer pedidos educados.',
      struct:'me levantaría / te levantarías / se levantaría / nos levantaríamos / os levantaríais / se levantarían',
      conjBase:'me levantaría · te levantarías · se levantaría\nnos levantaríamos · os levantaríais · se levantarían',
      phrase:'Si no tuviera trabajo, me levantaría a las diez tranquilamente.', tr:'Se não tivesse trabalho, me levantaria às dez tranquilamente.',
      ctx:'Rotinas imaginárias, hipóteses sobre estilo de vida, pedidos educados.',
      mem:'ME levantaRÍA — pronome antes, terminação -ía tônica.',
      err:'"Si me levantaría tarde" ❌ → "Si me levantara tarde, estaría cansada" ✓',
      challenge:'Complete: "Si estuviera de vacaciones, ___ muy tarde todos los días."',
      mission:'Descreva sua rotina ideal de férias usando levantarse no condicional.',
      curiosity:'"¿Te levantarías a las 5 am por el español?" — o condicional como reflexão motivacional!',
      pron:'me le-van-ta-RÍ-a (5 sílabas)', emo:'💭' },
    { verb:'LEVANTARSE', tense:'imperativo', label:'Imperativo', emoji:'🚀', level:'A2', xp:50,
      tagline:'¡Levántate! — o imperativo reflexivo com acento!',
      explain:'Imperativo reflexivo: o pronome SE vai ATRÁS do verbo (enclítico). Ao adicionar o SE, surge um ACENTO para manter a tonicidade original!',
      struct:'(tú): ¡Levántate!✦ | (usted): ¡Levántese! | (nosotros): ¡Levantémonos! | (ustedes): ¡Levántense!',
      conjBase:'¡Levántate! (tú)✦ · ¡Levántese! (Ud.)\n¡Levantémonos! (nos.) · ¡Levántense! (Uds.)',
      phrase:'¡Levántate! ¡Ya es tarde! ¡El español te espera!', tr:'Levanta-te! Já é tarde! O espanhol te espera!',
      ctx:'Ordens diretas, motivação, comandos de rotina.',
      mem:'¡LevÁNtate! — o acento preserva a tonicidade original ao adicionar o SE.',
      err:'"¡Levánte!" ❌ ou "¡Levantate!" sem acento ❌ → "¡Levántate!" ✓ (acento obrigatório!)',
      challenge:'Crie 3 comandos motivacionais matinais usando o imperativo reflexivo.',
      mission:'Escreva uma sequência de ordens para uma rotina matinal em espanhol.',
      curiosity:'O padrão do acento: LevÁNtate, DÚchate, AcUÉRdate — sempre na sílaba tônica original!',
      pron:'le-VÁN-ta-te (acento na sílaba VAN — marcada!)', emo:'🚀' },
  ],

  ducharse: [
    { verb:'DUCHARSE', tense:'infinitivo', label:'Infinitivo', emoji:'🚿', level:'A1', xp:10,
      tagline:'A higiene diária em espanhol!',
      explain:'DUCHARSE é um verbo reflexivo regular. Você SE ducha — a ação de tomar banho é sobre você mesmo. Muito útil para descrever rotinas!',
      struct:'Pronome reflexivo + DUCHAR (conjugado) | DUCHAR + SE (infinitivo)',
      conjBase:'ducharse',
      phrase:'Necesito ducharme antes de salir.', tr:'Preciso tomar banho antes de sair.',
      ctx:'Com modais: necesito ducharme, voy a ducharme, tengo que ducharme…',
      mem:'DUCHAR é a ação, SE é "a si mesmo". ME ducho = eu me ducho (não ducho outra pessoa).',
      err:'"Yo ducharse" ❌ → na conjugação o pronome se separa: "Yo me ducho" ✓',
      challenge:'Forme 3 frases com DUCHARSE usando verbos modais.',
      mission:'Descreva sua rotina de higiene em espanhol usando verbos reflexivos.',
      curiosity:'Em espanhol também existe "BAÑARSE" (tomar banho de banheira). DUCHARSE é para chuveiro!',
      pron:'du-CHAR-se (regular, acento na última do infinitivo)', emo:'🚿' },
    { verb:'DUCHARSE', tense:'presente', label:'Presente', emoji:'💧', level:'A1', xp:20,
      tagline:'Me ducho — rotina de higiene!',
      explain:'DUCHARSE no presente é completamente regular. Pronome reflexivo antes do verbo conjugado.',
      struct:'me ducho / te duchas / se ducha / nos duchamos / os ducháis / se duchan',
      conjBase:'me ducho · te duchas · se ducha\nnos duchamos · os ducháis · se duchan',
      phrase:'Me ducho todas las mañanas antes del desayuno.', tr:'Tomo banho toda manhã antes do café da manhã.',
      ctx:'Rotina diária de higiene, hábitos pessoais.',
      mem:'ME ducho — pronome ANTES do verbo. Fácil! Regular como HABLAR mas reflexivo.',
      err:'"Yo ducho me" ❌ → pronome ANTES: "Yo me ducho" ✓',
      challenge:'Complete: "Ella ___ por las noches. ¿A qué hora ___ tú normalmente?"',
      mission:'Descreva sua rotina de higiene completa em espanhol.',
      curiosity:'Ducha fría o caliente? Espanhóis e latinos adoram discutir isso — ótimo tema de conversa!',
      pron:'me DU-cho (tônica em DU)', emo:'💧' },
    { verb:'DUCHARSE', tense:'passado', label:'Pret. Indefinido', emoji:'🛁', level:'A2', xp:30,
      tagline:'Me duché — o passado da rotina!',
      explain:'Pretérito de DUCHARSE: regular. Pronome antes do verbo no passado.',
      struct:'me duché / te duchaste / se duchó / nos duchamos / os duchasteis / se ducharon',
      conjBase:'me duché · te duchaste · se duchó\nnos duchamos · os duchasteis · se ducharon',
      phrase:'Ayer me duché rápido porque llegaba tarde.', tr:'Ontem tomei banho rápido porque estava chegando atrasada.',
      ctx:'Contar sobre a rotina passada, situações específicas.',
      mem:'ME duché (acento É) — padrão regular -AR. Yo: -é, él/ella: -ó.',
      err:'"Me duchó" para yo ❌ → "Me duché" ✓ (-é para yo, -ó para él/ella)',
      challenge:'Conta como foi sua manhã de ontem usando reflexivos.',
      mission:'Descreva um dia de viagem onde a rotina foi diferente usando ducharse.',
      curiosity:'Nos países hispânicos, a frequência do banho e o horário variam muito por cultura!',
      pron:'me du-CHÉ (acento agudo no É)', emo:'🛁' },
    { verb:'DUCHARSE', tense:'futuro', label:'Futuro', emoji:'📅', level:'A2', xp:40,
      tagline:'Me ducharé — planos de higiene!',
      explain:'Futuro de DUCHARSE: regular. Para planos, rotinas futuras e negociações cotidianas.',
      struct:'me ducharé / te ducharás / se duchará / nos ducharemos / os ducharéis / se ducharán',
      conjBase:'me ducharé · te ducharás · se duchará\nnos ducharemos · os ducharéis · se ducharán',
      phrase:'Mañana me ducharé más temprano para llegar puntual.', tr:'Amanhã tomarei banho mais cedo para chegar pontual.',
      ctx:'Planos e compromissos de rotina futura.',
      mem:'ME ducharÉ — pronome antes, acento na terminação RÉ.',
      err:'"Me duchaé" ❌ → "Me ducharé" ✓ (infinitivo completo + é)',
      challenge:'Planeja sua rotina de amanhã de manhã em espanhol.',
      mission:'Escreva sua rotina matinal ideal do futuro usando verbos reflexivos.',
      curiosity:'Perífrasis: "me voy a duchar" (fala informal) vs "me ducharé" (mais formal). Ambos corretos!',
      pron:'me du-cha-RÉ (acento na última)', emo:'📅' },
    { verb:'DUCHARSE', tense:'subjuntivo', label:'Subjuntivo', emoji:'🌊', level:'B1', xp:60,
      tagline:'Me duche — recomendações de saúde!',
      explain:'Subjuntivo de DUCHARSE: regular. Para recomendações, desejos sobre hábitos de outros.',
      struct:'que me duche / te duches / se duche / nos duchemos / os duchéis / se duchen',
      conjBase:'que me duche · te duches · se duche\nnos duchemos · os duchéis · se duchen',
      phrase:'El médico recomienda que te duches con agua fría por las mañanas.', tr:'O médico recomenda que você tome banho com água fria nas manhãs.',
      ctx:'Recomendações de saúde e higiene, desejos sobre hábitos.',
      mem:'Subjuntivo -AR: duch- + e/es/e/emos/éis/en (com pronome antes!)',
      err:'"Recomienda que te duchas" ❌ → "que te duches" ✓',
      challenge:'Dê 3 recomendações de saúde usando "que + ducharse no subjuntivo".',
      mission:'Crie recomendações de bem-estar em espanhol usando verbos reflexivos.',
      curiosity:'Duchas frias estão em alta: "Es importante que te duches con agua fría" é tendência!',
      pron:'me DU-che (tônica em DU)', emo:'🌊' },
    { verb:'DUCHARSE', tense:'condicional', label:'Condicional', emoji:'💭', level:'B1', xp:70,
      tagline:'Me ducharía — hipóteses de conforto!',
      explain:'Condicional de DUCHARSE: regular. Para rotinas hipotéticas ou pedidos educados.',
      struct:'me ducharía / te ducharías / se ducharía / nos ducharíamos / os ducharíais / se ducharían',
      conjBase:'me ducharía · te ducharías · se ducharía\nnos ducharíamos · os ducharíais · se ducharían',
      phrase:'Si pudiera, me ducharía dos veces al día en verano.', tr:'Se pudesse, tomaria banho duas vezes por dia no verão.',
      ctx:'Rotinas hipotéticas, condições imaginárias de conforto.',
      mem:'ME ducharÍA — pronome antes, terminação -ía tônica.',
      err:'"Si me ducharía" ❌ → "Si me duchara, me sentiría mejor" ✓',
      challenge:'Descreva sua rotina hipotética de hotel de luxo usando ducharse.',
      mission:'Como seria sua rotina de bem-estar ideal? Use ducharse e outros reflexivos.',
      curiosity:'"¿Te ducharías con agua fría?" — o condicional como pergunta reflexiva sobre hábitos!',
      pron:'me du-cha-RÍ-a (5 sílabas)', emo:'💭' },
    { verb:'DUCHARSE', tense:'imperativo', label:'Imperativo', emoji:'✨', level:'A2', xp:50,
      tagline:'¡Dúchate! — com acento obrigatório!',
      explain:'Imperativo reflexivo: o SE vai ATRÁS do verbo. ¡Dúchate! (tú) com acento obrigatório na DÚ para manter a tonicidade original!',
      struct:'(tú): ¡Dúchate!✦ | (usted): ¡Dúchese! | (nosotros): ¡Duchémonos! | (ustedes): ¡Dúchense!',
      conjBase:'¡Dúchate! (tú)✦ · ¡Dúchese! (Ud.)\n¡Duchémonos! (nos.) · ¡Dúchense! (Uds.)',
      phrase:'¡Dúchate y descansa! Fue un día largo pero productivo.', tr:'Tome banho e descanse! Foi um dia longo mas produtivo.',
      ctx:'Instruções de rotina, cuidado com outros, ordens diretas.',
      mem:'¡DÚchate! — acento na primeira sílaba (DÚ) para manter a tonicidade original.',
      err:'"¡Duchate!" sem acento ❌ → "¡Dúchate!" ✓ (acento obrigatório!)',
      challenge:'Crie uma sequência de cuidados pessoais usando imperativos reflexivos.',
      mission:'Escreva uma mensagem motivacional de fim de dia usando verbos reflexivos no imperativo.',
      curiosity:'Padrão do acento: DÚchate, LEvántate, AcUÉRdate — sempre na sílaba tônica original!',
      pron:'DÚ-cha-te (acento na DÚ — marcado!)', emo:'✨' },
  ],

  acordarse: [
    { verb:'ACORDARSE', tense:'infinitivo', label:'Infinitivo', emoji:'💭', level:'A1', xp:10,
      tagline:'O verbo da memória — reflexivo e irregular!',
      explain:'ACORDARSE DE = lembrar-se de. É reflexivo (ação sobre si mesmo) E irregular (O→UE quando tônico). Me acuerdo = eu me lembro. Não confundir com ACORDAR (chegar a um acordo)!',
      struct:'ME/TE/SE + ACORD- (regular) ou ACUERD- (irregular tônico) + terminação',
      conjBase:'acordarse',
      phrase:'Necesito acordarme de practicar español todos los días.', tr:'Preciso me lembrar de praticar espanhol todos os dias.',
      ctx:'Com modais: necesito acordarme de, tengo que acordarme de, voy a acordarme de…',
      mem:'ACORDARSE DE = lembrar-se DE. Sempre com DE antes do que você lembra!',
      err:'"Acordarse un número" ❌ → sempre com DE: "Acordarse DE un número" ✓',
      challenge:'Forme 3 frases com ACORDARSE DE usando modais.',
      mission:'Liste 5 coisas de que você precisa se lembrar hoje em espanhol.',
      curiosity:'ACORDARSE (reflexivo) ≠ ACORDAR (fazer um acordo). Dois verbos completamente diferentes!',
      pron:'a-cor-DAR-se (regular no infinitivo)', emo:'💭' },
    { verb:'ACORDARSE', tense:'presente', label:'Presente', emoji:'🧠', level:'A1', xp:20,
      tagline:'Me acuerdo — irregular O→UE!',
      explain:'ACORDARSE no presente é irregular: O→UE nas formas tônicas (yo, tú, él, ellos). Nosotros/vosotros mantêm o O (não são tônicas na raiz).',
      struct:'me acuerdo / te acuerdas / se acuerda / nos acordamos / os acordáis / se acuerdan',
      conjBase:'me acuerdo · te acuerdas · se acuerda\nnos acordamos · os acordáis · se acuerdan',
      phrase:'¿Te acuerdas de tu primera clase de español? Yo me acuerdo perfectamente.', tr:'Você se lembra da sua primeira aula de espanhol? Eu me lembro perfeitamente.',
      ctx:'Memórias, lembranças, o que não se deve esquecer.',
      mem:'O→UE nas formas tônicas: me aCUERdo, te aCUERdas. Nos/vos: nos aCORdamos (átono = sem ditongo).',
      err:'"Me acorto de" ❌ → "Me acuerdo de" ✓ | sem DE: "Me acuerdo ___" ❌',
      challenge:'Complete: "¿___ de la tarea? Ella no ___ del vocabulario nuevo."',
      mission:'Conta 3 memórias especiais usando "me acuerdo de…"',
      curiosity:'A irregularidade O→UE de ACORDARSE é a mesma de PODER (puedo), VOLVER (vuelvo), DOLER (duele).',
      pron:'me a-CUER-do (tônica em CUER, o UE é ditongo)', emo:'🧠' },
    { verb:'ACORDARSE', tense:'passado', label:'Pret. Indefinido', emoji:'📸', level:'A2', xp:30,
      tagline:'Me acordé — regular no passado!',
      explain:'Pretérito de ACORDARSE: REGULAR! A irregularidade O→UE não aparece no passado (mesmo padrão de DOLER — a irregularidade some no pretérito).',
      struct:'me acordé / te acordaste / se acordó / nos acordamos / os acordasteis / se acordaron',
      conjBase:'me acordé · te acordaste · se acordó\nnos acordamos · os acordasteis · se acordaron',
      phrase:'Ayer me acordé de llamar a mi madre justo a tiempo.', tr:'Ontem me lembrei de ligar para minha mãe bem na hora.',
      ctx:'Lembranças que você teve no passado, o que você lembrou ou esqueceu.',
      mem:'ME acordé (regular!), sem ditongo no passado. A irregularidade UE some no pretérito!',
      err:'"Me acordué de" ❌ — no passado não tem ditongo → "Me acordé de" ✓',
      challenge:'Conta um momento em que você se lembrou de algo importante usando acordarse.',
      mission:'Descreva 3 momentos do passado em que você se lembrou ou se esqueceu de algo.',
      curiosity:'O passado de ACORDARSE é regular — aproveite quando o espanhol facilita!',
      pron:'me a-cor-DÉ (acento agudo no É, sem ditongo UE!)', emo:'📸' },
    { verb:'ACORDARSE', tense:'futuro', label:'Futuro', emoji:'🗒️', level:'A2', xp:40,
      tagline:'Me acordaré — comprometimento e promessas!',
      explain:'Futuro de ACORDARSE: regular! Para prometer lembrar de algo ou prever se vai lembrar.',
      struct:'me acordaré / te acordarás / se acordará / nos acordaremos / os acordaréis / se acordarán',
      conjBase:'me acordaré · te acordarás · se acordará\nnos acordaremos · os acordaréis · se acordarán',
      phrase:'Te prometo que me acordaré de traer el material la próxima clase.', tr:'Te prometo que vou me lembrar de trazer o material na próxima aula.',
      ctx:'Promessas, previsões sobre memória, comprometimentos futuros.',
      mem:'ME acordaRÉ — regular, sem ditongo. Pronome antes, acento na terminação.',
      err:'"Me acorDaré" sem O ❌ → "Me acordaré" ✓ (raiz completa ACORD-)',
      challenge:'Faça 3 promessas usando "me acordaré de…"',
      mission:'Liste 5 coisas das quais você vai se lembrar nos próximos dias em espanhol.',
      curiosity:'"¿Te acordarás de mí?" — o futuro de ACORDARSE é também poético e sentimental!',
      pron:'me a-cor-da-RÉ (acento na última)', emo:'🗒️' },
    { verb:'ACORDARSE', tense:'subjuntivo', label:'Subjuntivo', emoji:'✍️', level:'B1', xp:60,
      tagline:'Me acuerde — irregular no subjuntivo!',
      explain:'Subjuntivo de ACORDARSE: IRREGULAR! O→UE nas formas tônicas, igual ao presente. A irregularidade retorna no subjuntivo!',
      struct:'que me acuerde / te acuerdes / se acuerde / nos acordemos / os acordéis / se acuerden',
      conjBase:'que me acuerde · te acuerdes · se acuerde\nnos acordemos · os acordéis · se acuerden',
      phrase:'Es importante que te acuerdes de hacer la tarea antes del miércoles.', tr:'É importante que você se lembre de fazer a tarefa antes de quarta.',
      ctx:'Recomendações sobre memória e organização, desejos sobre o que outros lembrem.',
      mem:'O subjuntivo de ACORDARSE mantém o UE nas formas tônicas — igual ao presente!',
      err:'"Es importante que te acordes" ❌ → "que te acuerdes" ✓ (com UE!)',
      challenge:'Complete: "Te recomiendo que ___ de estudiar el vocabulario cada día."',
      mission:'Dê 3 recomendações pedagógicas usando "es importante que te acuerdes de…"',
      curiosity:'A irregularidade O→UE aparece onde a raiz é tônica: presente E subjuntivo. Não no passado nem futuro!',
      pron:'me a-CUER-de (tônica em CUER, como no presente)', emo:'✍️' },
    { verb:'ACORDARSE', tense:'condicional', label:'Condicional', emoji:'🌀', level:'B1', xp:70,
      tagline:'Me acordaría — memória hipotética!',
      explain:'Condicional de ACORDARSE: regular. Para hipóteses sobre memória e situações imaginárias.',
      struct:'me acordaría / te acordarías / se acordaría / nos acordaríamos / os acordaríais / se acordarían',
      conjBase:'me acordaría · te acordarías · se acordaría\nnos acordaríamos · os acordaríais · se acordarían',
      phrase:'Si tuviera mejor memoria, me acordaría de todo lo que aprendo.', tr:'Se eu tivesse memória melhor, lembraria de tudo que aprendo.',
      ctx:'Hipóteses sobre memória, situações imaginárias, pedidos educados.',
      mem:'ME acordaRÍA — regular no condicional, sem ditongo UE.',
      err:'"Si me acordaría" ❌ → "Si me acordara, actuaría diferente" ✓',
      challenge:'Complete: "Si estudiara más, ___ mejor el vocabulario."',
      mission:'Descreva como seria seu aprendizado se você tivesse memória fotográfica.',
      curiosity:'"Me acordaría de ti para siempre" — o condicional de ACORDARSE é romântico e literário!',
      pron:'me a-cor-da-RÍ-a (5 sílabas)', emo:'🌀' },
    { verb:'ACORDARSE', tense:'imperativo', label:'Imperativo', emoji:'📌', level:'A2', xp:50,
      tagline:'¡Acuérdate! — acento + irregular!',
      explain:'Imperativo de ACORDARSE: ¡Acuérdate! com ACENTO e com irregularidade UE! Dois pontos de atenção ao mesmo tempo.',
      struct:'(tú): ¡Acuérdate!✦ | (usted): ¡Acuérdese! | (nosotros): ¡Acordémonos! | (ustedes): ¡Acuérdense!',
      conjBase:'¡Acuérdate! (tú)✦ · ¡Acuérdese! (Ud.)\n¡Acordémonos! (nos.) · ¡Acuérdense! (Uds.)',
      phrase:'¡Acuérdate de estudiar hoy! ¡El español te lo agradecerá!', tr:'Lembre-se de estudar hoje! O espanhol vai te agradecer!',
      ctx:'Lembretes, instruções importantes, pedidos de que alguém não esqueça.',
      mem:'¡aCUÉRdate! — duas coisas: SE vai atrás E tem o UE da irregularidade. Cuidado duplo!',
      err:'"¡Acordate!" sem UE ❌ → "¡Acuérdate!" ✓ (com ditongo UE + acento)',
      challenge:'Escreva 3 lembretes importantes para alunos usando "¡Acuérdate de…!"',
      mission:'Crie uma lista de lembretes motivacionais para estudantes usando ACORDARSE.',
      curiosity:'"¡Acuérdate!" é um dos imperativos mais usados em WhatsApp para lembretes!',
      pron:'a-CUER-da-te (acento na CUER, ditongo UE!)', emo:'📌' },
  ],

  caerse: [
    { verb:'CAERSE', tense:'infinitivo', label:'Infinitivo', emoji:'🤸', level:'A1', xp:10,
      tagline:'Cair — reflexivo com irregularidades especiais!',
      explain:'CAERSE = cair fisicamente. Reflexivo irregular: YO ME CAIGO (com IG!) no presente e no subjuntivo. Pretérito tem cayó/cayeron (com Y!). Também: "caer bien/mal" = agradar ou não.',
      struct:'Pronome reflexivo + CAER (conjugado) — raiz: caig- (yo/subj.) ou cay- (pretérito 3ª)',
      conjBase:'caerse',
      phrase:'Hay que tener cuidado para no caerse en las escaleras.', tr:'É preciso ter cuidado para não cair nas escadas.',
      ctx:'Com modais: puede caerse, suele caerse, va a caerse, es fácil caerse…',
      mem:'CAERSE tem duas irregularidades: CAIGO (presente yo) e CAYÓ (pretérito él).',
      err:'"Yo caerse" ❌ → na conjugação o pronome se separa: "yo me caigo" ✓',
      challenge:'Forme 3 frases de aviso usando CAERSE com diferentes modais.',
      mission:'Escreva 3 avisos de segurança em espanhol usando CAERSE.',
      curiosity:'CAERSE (cair fisicamente) vs CAER BIEN/MAL (uma pessoa te agrada/não agrada). Mesmo verbo, usos opostos!',
      pron:'ca-ER-se (acento na última do infinitivo)', emo:'🤸' },
    { verb:'CAERSE', tense:'presente', label:'Presente', emoji:'😱', level:'A1', xp:20,
      tagline:'Me caigo — YO CAIGO com G especial!',
      explain:'CAERSE no presente é irregular: YO ME CAIGO (raiz CAIG-). Todas as outras formas são regulares. A irregularidade do yo é como TRAER (traigo), OÍR (oigo).',
      struct:'me caigo / te caes / se cae / nos caemos / os caéis / se caen',
      conjBase:'me caigo · te caes · se cae\nnos caemos · os caéis · se caen',
      phrase:'Me caigo mucho cuando corro rápido. ¿A ti te cae bien la gente nueva?', tr:'Caio muito quando corro rápido. Você também se dá bem com pessoas novas?',
      ctx:'Quedas físicas habituais, impressões sobre pessoas (caer bien/mal).',
      mem:'YO ME CAIGO — G especial! Como traigo, oigo, salgo. Família dos verbos com G em yo!',
      err:'"Yo me cao" ❌ → "Yo me caigo" ✓ (com G!)',
      challenge:'Complete: "Ella ___ muy bien. A nosotros siempre nos ___ los turistas."',
      mission:'Descreva situações em que você costuma cair usando me caigo.',
      curiosity:'"Me cae bien" = a pessoa me agrada. "Me cae mal" = não gosto dela. CAERSE além da física!',
      pron:'me CAI-go (tônica em CAI)', emo:'😱' },
    { verb:'CAERSE', tense:'passado', label:'Pret. Indefinido', emoji:'🩹', level:'A2', xp:30,
      tagline:'Me caí / se cayó — pretérito com Y especial!',
      explain:'Pretérito de CAERSE: irregular! I→Y antes de vogal na 3ª pessoa: me caí (yo), se cayó, se cayeron (com Y!). O Y aparece na 3ª pessoa singular e plural.',
      struct:'me caí / te caíste / se cayó / nos caímos / os caísteis / se cayeron',
      conjBase:'me caí · te caíste · se cayó\nnos caímos · os caísteis · se cayeron',
      phrase:'Me caí en la calle ayer. ¡Qué vergüenza! Por suerte no me pasó nada.', tr:'Caí na rua ontem. Que vergonha! Por sorte não me aconteceu nada.',
      ctx:'Quedas no passado, acidentes físicos passados.',
      mem:'me caÍ, te caÍste... se caYÓ, se caYERON — o I vira Y antes de O e E na 3ª pessoa!',
      err:'"Se caió" ❌ → "Se cayó" ✓ (I→Y antes de vogal: caió→cayó)',
      challenge:'Complete: "El niño ___ de la bicicleta y ___eron todos de risa."',
      mission:'Conta uma história engraçada ou embaraçosa de quando você caiu.',
      curiosity:'O mesmo fenômeno I→Y acontece em LEER (leyó), OÍR (oyó), CREER (creyó). Família do Y!',
      pron:'me ca-Í (acento no Í) | se ca-YÓ (acento no Ó)', emo:'🩹' },
    { verb:'CAERSE', tense:'futuro', label:'Futuro', emoji:'⚡', level:'A2', xp:40,
      tagline:'Me caeré — avisos e previsões!',
      explain:'Futuro de CAERSE: regular! Infinitivo caer + terminações. Sem a irregularidade CAIG-.',
      struct:'me caeré / te caerás / se caerá / nos caeremos / os caeréis / se caerán',
      conjBase:'me caeré · te caerás · se caerá\nnos caeremos · os caeréis · se caerán',
      phrase:'¡Ten cuidado! Si corres así, te caerás y te dolerá.', tr:'Cuidado! Se correr assim, vai cair e vai doer.',
      ctx:'Avisos de quedas futuras, consequências previstas, alertas de segurança.',
      mem:'ME caeRÉ — regular no futuro! A irregularidade CAIG- some.',
      err:'"me cairé" ❌ → "me caeré" ✓ (infinitivo completo CAER + é)',
      challenge:'Dê 3 avisos de segurança usando "te caerás si…"',
      mission:'Escreva um guia de segurança básico em espanhol usando caerse no futuro.',
      curiosity:'"¿Se caerá el gobierno?" — CAERSE em política significa "cair do poder". Polissemia!',
      pron:'me ca-e-RÉ (3 sílabas, acento na última)', emo:'⚡' },
    { verb:'CAERSE', tense:'subjuntivo', label:'Subjuntivo', emoji:'🙏', level:'B1', xp:60,
      tagline:'Me caiga — irregular como o presente!',
      explain:'Subjuntivo de CAERSE: IRREGULAR! Parte do YO presente (me caigo → me caiga). Raiz CAIG- em todas as formas do subjuntivo.',
      struct:'que me caiga / te caigas / se caiga / nos caigamos / os caigáis / se caigan',
      conjBase:'que me caiga · te caigas · se caiga\nnos caigamos · os caigáis · se caigan',
      phrase:'Espero que no te caigas con ese suelo mojado. ¡Cuidado!', tr:'Espero que você não caia com esse chão molhado. Cuidado!',
      ctx:'Desejos de segurança, recomendações para prevenir quedas.',
      mem:'Subjuntivo parte de YO: me CAIGO → que me CAIGA. Regra do YO sempre funciona!',
      err:'"Espero que no te caes" ❌ → "que no te caigas" ✓',
      challenge:'Complete: "Es peligroso que ___ los niños de los árboles."',
      mission:'Escreva 3 avisos de segurança usando "Es importante que no se caiga(n)…"',
      curiosity:'"Caiga quien caiga" = "caia quem cair" — expressão idiomática muito usada em política!',
      pron:'me CAI-ga (tônica em CAI)', emo:'🙏' },
    { verb:'CAERSE', tense:'condicional', label:'Condicional', emoji:'🎭', level:'B1', xp:70,
      tagline:'Me caería — hipótese e empatia!',
      explain:'Condicional de CAERSE: regular. Para hipóteses sobre quedas e situações imaginárias.',
      struct:'me caería / te caerías / se caería / nos caeríamos / os caeríais / se caerían',
      conjBase:'me caería · te caerías · se caería\nnos caeríamos · os caeríais · se caerían',
      phrase:'Si corriera en ese suelo mojado, me caería seguramente.', tr:'Se eu corresse nesse chão molhado, com certeza cairia.',
      ctx:'Hipóteses sobre quedas, empatia, situações imaginárias de risco.',
      mem:'ME caeRÍA — regular no condicional. Sem irregularidade CAIG-.',
      err:'"Si me caería" ❌ → "Si me cayera, me dolería" ✓',
      challenge:'Descreva 3 situações hipotéticas de risco usando "me caería si…"',
      mission:'Escreva um texto sobre riscos hipotéticos em espanhol usando caerse e doler.',
      curiosity:'"Me caería de risa" = morreria de rir. CAERSE em expressões idiomáticas é riquíssimo!',
      pron:'me ca-e-RÍ-a (4 sílabas)', emo:'🎭' },
    { verb:'CAERSE', tense:'imperativo', label:'Imperativo', emoji:'🚫', level:'A2', xp:50,
      tagline:'¡No te caigas! — aviso urgente!',
      explain:'Imperativo negativo de CAERSE: ¡No te caigas! (usa o subjuntivo). Afirmativo ¡Cáete! (enclítico com acento).',
      struct:'(tú) neg.: ¡No te caigas! | (tú) af.: ¡Cáete!✦ | (usted): ¡No se caiga! | (ustedes): ¡No se caigan!',
      conjBase:'¡No te caigas! (neg. tú) · ¡Cáete! (af. tú)✦\n¡No se caiga! (Ud.) · ¡No se caigan! (Uds.)',
      phrase:'¡No te caigas! El suelo está mojado. ¡Ten cuidado!', tr:'Não caia! O chão está molhado. Cuidado!',
      ctx:'Avisos urgentes de segurança, comandos para prevenir quedas.',
      mem:'¡No te caigas! — negativo usa CAIG- do subjuntivo. ¡Cáete! — afirmativo com acento!',
      err:'"¡No te caes!" ❌ (presente, não imperativo neg.) → "¡No te caigas!" ✓',
      challenge:'Crie 3 avisos de segurança urgentes usando o imperativo negativo de CAERSE.',
      mission:'Escreva instruções de segurança para uma trilha em espanhol.',
      curiosity:'"¡Cáete!" é raramente usado positivamente. Na prática, usa-se quase sempre "¡No te caigas!"',
      pron:'no te CAI-gas (tônica em CAI)', emo:'🚫' },
  ],

  quedar: [
    { verb:'QUEDAR', tense:'infinitivo', label:'Infinitivo', emoji:'📅', level:'A1', xp:10,
      tagline:'O verbo dos planos sociais e da vida urbana!',
      explain:'QUEDAR tem 3 usos principais: (1) QUEDAR CON = combinar encontro; (2) QUEDARSE = ficar/permanecer; (3) QUEDARLE BIEN/MAL = ficar bem/mal (roupa, cor). Um verbo, três histórias!',
      struct:'3 usos: QUEDAR CON (planos) | QUEDARSE (ficar) | QUEDARLE (caber/ficar)',
      conjBase:'quedar',
      phrase:'¿Quieres quedar esta semana? Tenemos mucho que hablar.', tr:'Quer combinar de nos encontrar esta semana? Temos muito para conversar.',
      ctx:'Com modais: podemos quedar, quiero quedar, tenemos que quedar…',
      mem:'QUEDAR = combinar. "¿Quedamos?" é a pergunta mais espanhola para fazer planos!',
      err:'"¿Quieres quedar?" pode soar vago. Especifique: "¿Quieres quedar el sábado?" ✓',
      challenge:'Convide um amigo para se encontrar usando QUEDAR CON + dia e hora.',
      mission:'Planeje um encontro imaginário em espanhol: local, hora e atividade.',
      curiosity:'QUEDAR é o verbo social mais usado em Espanha para combinar encontros. Na América Latina preferem "encontrarse" ou "verse".',
      pron:'que-DAR (acento na última)', emo:'📅' },
    { verb:'QUEDAR', tense:'presente', label:'Presente', emoji:'🤝', level:'A1', xp:20,
      tagline:'¿Quedamos? — o convite mais espanhol!',
      explain:'QUEDAR no presente é completamente regular. Três usos simultâneos no dia a dia hispânico.',
      struct:'quedo / quedas / queda / quedamos / quedáis / quedan',
      conjBase:'quedo · quedas · queda\nquedamos · quedáis · quedan',
      phrase:'¿A qué hora quedamos? Yo me quedo en casa si llueve.', tr:'A que horas nos encontramos? Eu fico em casa se chover.',
      ctx:'Combinar encontros, ficar em algum lugar, como roupa fica no corpo.',
      mem:'¿QUEDAMOS? = "Nos encontramos?" A forma mais usada para fazer planos em espanhol!',
      err:'"¿Quedamos mañana?" ✓ mas especifique: "¿Quedamos mañana a las 6 en el café?" ✓✓',
      challenge:'Combine um encontro com um amigo: hora, local e atividade usando QUEDAR.',
      mission:'Escreva uma conversa de WhatsApp para combinar um encontro em espanhol.',
      curiosity:'"¿Quedamos?" respondido com "¡Dale!" (América) ou "¡Vale!" (Espanha) — regionalismos!',
      pron:'que-DA-mos (tônica em DA)', emo:'🤝' },
    { verb:'QUEDAR', tense:'passado', label:'Pret. Indefinido', emoji:'📖', level:'A2', xp:30,
      tagline:'Quedé / me quedé — plano que aconteceu!',
      explain:'Pretérito de QUEDAR: regular! QUEDÉ (combinei/me encontrei), ME QUEDÉ (fiquei). Use o reflexivo para "ficar" em algum estado ou lugar.',
      struct:'quedé / quedaste / quedó / quedamos / quedasteis / quedaron',
      conjBase:'quedé · quedaste · quedó\nquedamos · quedasteis · quedaron',
      phrase:'Quedé con Ana a las 8 pero me quedé dormida. ¡Qué vergüenza!', tr:'Combinei com a Ana às 8 mas adormeci. Que vergonha!',
      ctx:'Planos passados, onde você ficou, como ficou após algo.',
      mem:'QUEDÉ (combinei), ME QUEDÉ (fiquei) — o reflexivo muda o significado!',
      err:'"Quedé dormida" ❌ → "Me quedé dormida" ✓ (ficar adormecida = reflexivo!)',
      challenge:'Conta sobre um encontro que você combinou (ou esqueceu!) usando quedarse.',
      mission:'Descreva seu último encontro social em espanhol usando quedar.',
      curiosity:'"Quedarse + adjetivo" descreve transformação: me quedé helada, me quedé sin palabras!',
      pron:'que-DÉ (acento no É)', emo:'📖' },
    { verb:'QUEDAR', tense:'futuro', label:'Futuro', emoji:'📆', level:'A2', xp:40,
      tagline:'Quedaremos — planos e compromissos futuros!',
      explain:'Futuro de QUEDAR: regular! Para planos futuros confirmados, comprometimentos e o que vai ficar.',
      struct:'quedaré / quedarás / quedará / quedaremos / quedaréis / quedarán',
      conjBase:'quedaré · quedarás · quedará\nquedaremos · quedaréis · quedarán',
      phrase:'Esta semana quedaremos para estudiar español juntos. ¿Te parece bien?', tr:'Esta semana vamos nos encontrar para estudar espanhol juntos. Acha bem?',
      ctx:'Planos futuros confirmados, comprometimentos sociais, o que vai sobrar/ficar.',
      mem:'QUEDARÉ = quedar + é. Regular! Me quedaré se usar quedarse.',
      err:'Sem contexto temporal "¿A qué hora quedas?" pode soar como presente. Adicione contexto!',
      challenge:'Organize 3 planos futuros usando quedar com horários e locais.',
      mission:'Escreva uma agenda social para a próxima semana em espanhol usando QUEDAR.',
      curiosity:'"¿Cómo quedará la cosa?" = "Como vai ficar a situação?" — QUEDAR para resultados futuros!',
      pron:'que-da-RÉ (acento na última)', emo:'📆' },
    { verb:'QUEDAR', tense:'subjuntivo', label:'Subjuntivo', emoji:'✨', level:'B1', xp:60,
      tagline:'Quede — esperanças e acordos!',
      explain:'Subjuntivo de QUEDAR: regular. Para desejos sobre planos, esperanças sobre resultados e situações.',
      struct:'que quede / quedes / quede / quedemos / quedéis / queden',
      conjBase:'que quede · quedes · quede\nquedemos · quedéis · queden',
      phrase:'Espero que quedemos este viernes para practicar español juntos.', tr:'Espero que a gente se encontre esta sexta para praticar espanhol juntos.',
      ctx:'Desejos sobre planos, esperanças sobre resultados, recomendações.',
      mem:'QUEDE = queda → quede. A→E no subjuntivo! Regular.',
      err:'"Espero que quedamos" ❌ → "Espero que quedemos" ✓ (subjuntivo, não indicativo!)',
      challenge:'Complete: "Ojalá que ___ claro lo que acordamos en la reunión."',
      mission:'Expresse 3 desejos sobre planos futuros usando "Espero que quedemos…"',
      curiosity:'"Que quede entre nosotros" = "Que fique entre nós" — QUEDAR em expressões de confidência!',
      pron:'que QUE-de (tônica na primeira sílaba)', emo:'✨' },
    { verb:'QUEDAR', tense:'condicional', label:'Condicional', emoji:'💭', level:'B1', xp:70,
      tagline:'Quedaría — convites hipotéticos e elegantes!',
      explain:'Condicional de QUEDAR: regular. Para convites elegantes, planos hipotéticos e situações imaginárias.',
      struct:'quedaría / quedarías / quedaría / quedaríamos / quedaríais / quedarían',
      conjBase:'quedaría · quedarías · quedaría\nquedaríamos · quedaríais · quedarían',
      phrase:'¿Con quién quedarías si pudieras cenar con cualquier persona del mundo?', tr:'Com quem você se encontraria se pudesse jantar com qualquer pessoa do mundo?',
      ctx:'Convites elegantes, planos hipotéticos, situações imaginárias sociais.',
      mem:'QUEDARÍA = quedar + ía. Regular! "¿Quedarías conmigo?" — convite elegante.',
      err:'"Si quedaría" ❌ → "Si pudiera, quedaría contigo" ✓',
      challenge:'Faça 3 convites hipotéticos elegantes usando "¿Quedarías conmigo para…?"',
      mission:'Crie uma conversa de convite elegante em espanhol usando quedaría.',
      curiosity:'"Quedaría bien si…" também descreve resultado estético — a roupa ficaria bem se…',
      pron:'que-da-RÍ-a (4 sílabas)', emo:'💭' },
    { verb:'QUEDAR', tense:'imperativo', label:'Imperativo', emoji:'📌', level:'A2', xp:50,
      tagline:'¡Quédate! — fica! Com acento obrigatório!',
      explain:'Imperativo de QUEDARSE: ¡Quédate! (fica!) com acento obrigatório na QUÉ. Para convidar alguém a ficar ou combinar algo.',
      struct:'(tú) quedar: queda | (tú) quedarse: ¡Quédate!✦ | (usted): ¡Quédese! | (ustedes): ¡Quédense!',
      conjBase:'¡Quédate! (tú)✦ · ¡Quédese! (Ud.)\n¡Quedémonos! (nos.) · ¡Quédense! (Uds.)',
      phrase:'¡Quédate un poco más! La clase acaba de empezar.', tr:'Fica mais um pouco! A aula acabou de começar.',
      ctx:'Convites para ficar, instruções para combinar, pedidos diretos.',
      mem:'¡QUÉdate! — acento na QUÉ para manter a tonicidade ao adicionar o TE.',
      err:'"¡Quedate!" sem acento ❌ → "¡Quédate!" ✓ (acento obrigatório!)',
      challenge:'Usa o imperativo de QUEDAR para fazer 3 convites diferentes.',
      mission:'Crie mensagens de convite para alunos usando quedarse no imperativo.',
      curiosity:'"¡Quédate!" é título de músicas famosas em espanhol — um verbo com vida cultural!',
      pron:'QUÉ-da-te (acento na QUÉ — marcado!)', emo:'📌' },
  ],
};

/* ══════════════════════════════════════════
   GRUPOS DE VERBOS (para o seletor)
   ══════════════════════════════════════════ */
const VERB_GROUPS = [
  { key: 'hablar',    label: 'HABLAR',    group: '🔤 Verbos Base', available: true  },
  { key: 'ser',       label: 'SER',       group: '🔤 Verbos Base', available: true  },
  { key: 'tener',     label: 'TENER',     group: '🔤 Verbos Base', available: true  },
  { key: 'estar',     label: 'ESTAR',     group: '🔤 Verbos Base', available: true  },
  { key: 'gustar',    label: 'GUSTAR',    group: '💛 Tipo Gustar', available: true  },
  { key: 'doler',     label: 'DOLER',     group: '💛 Tipo Gustar', available: true  },
  { key: 'molestar',  label: 'MOLESTAR',  group: '💛 Tipo Gustar', available: true  },
  { key: 'apetecer',  label: 'APETECER',  group: '💛 Tipo Gustar', available: true  },
  { key: 'levantarse',label: 'LEVANTARSE',group: '🔄 Reflexivos',  available: true  },
  { key: 'ducharse',  label: 'DUCHARSE',  group: '🔄 Reflexivos',  available: true  },
  { key: 'acordarse', label: 'ACORDARSE', group: '🔄 Reflexivos',  available: true  },
  { key: 'caerse',    label: 'CAERSE',    group: '🔄 Reflexivos',  available: true  },
  { key: 'quedar',    label: 'QUEDAR',    group: '🌟 Outros',      available: true  },
];

/* ══════════════════════════════════════════
   ESTADO DO BARALHO
   ══════════════════════════════════════════ */
const DECK = {
  verbKey:      'hablar',
  cardIdx:      0,
  flipped:      false,
  earned:       {},   // { 'hablar_0': true, ... }
  tenseFilter:  null, // null | 'Presente' | 'Pret. Indefinido' | ...
};

/* ══════════════════════════════════════════
   ILUSTRAÇÕES POR VERBO (SVG inline)
   ══════════════════════════════════════════ */
const VERB_IMAGES = {

hablar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#dce7ff"/><circle cx="52" cy="50" r="17" fill="#002a8f"/><path d="M28 112 Q52 79 76 112" stroke="#002a8f" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="148" cy="50" r="17" fill="#cf142b"/><path d="M124 112 Q148 79 172 112" stroke="#cf142b" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="72" y="16" width="56" height="30" rx="10" fill="white" stroke="#002a8f" stroke-width="2.5"/><path d="M78 46 L70 58 L90 46" fill="white" stroke="#002a8f" stroke-width="2" stroke-linejoin="round"/><circle cx="88" cy="31" r="3" fill="#002a8f"/><circle cx="100" cy="31" r="3" fill="#002a8f"/><circle cx="112" cy="31" r="3" fill="#002a8f"/><rect x="72" y="66" width="50" height="26" rx="9" fill="white" stroke="#cf142b" stroke-width="2.5"/><path d="M113 92 L122 104 L104 92" fill="white" stroke="#cf142b" stroke-width="2" stroke-linejoin="round"/><circle cx="88" cy="79" r="2.5" fill="#cf142b"/><circle cx="97" cy="79" r="2.5" fill="#cf142b"/><circle cx="106" cy="79" r="2.5" fill="#cf142b"/></svg>`,

ser: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#dce7ff"/><circle cx="90" cy="50" r="22" fill="#002a8f"/><circle cx="90" cy="44" r="9" fill="white" opacity="0.25"/><path d="M56 128 Q90 85 124 128" stroke="#002a8f" stroke-width="8" fill="none" stroke-linecap="round"/><polygon points="152,14 155,24 166,24 157,31 160,42 152,35 144,42 147,31 138,24 149,24" fill="#ff7828"/><line x1="118" y1="38" x2="128" y2="46" stroke="#ff7828" stroke-width="3" stroke-linecap="round"/><line x1="120" y1="55" x2="130" y2="52" stroke="#ff7828" stroke-width="3" stroke-linecap="round"/><line x1="118" y1="68" x2="127" y2="62" stroke="#ff7828" stroke-width="3" stroke-linecap="round"/></svg>`,

tener: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#fff5e8"/><rect x="68" y="54" width="64" height="52" rx="8" fill="#ff7828"/><rect x="68" y="54" width="64" height="18" rx="8" fill="#e05e00"/><circle cx="100" cy="48" r="18" fill="none" stroke="#ff7828" stroke-width="4.5"/><path d="M100 30 L100 34 M82 34 L85 37 M118 34 L115 37" stroke="#ff7828" stroke-width="3.5" stroke-linecap="round"/><circle cx="100" cy="80" r="9" fill="white" opacity="0.9"/><path d="M95 80 L99 84 L107 75" stroke="#ff7828" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,

estar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#e8f5e8"/><path d="M100 18 C78 18 58 38 58 60 C58 88 100 125 100 125 C100 125 142 88 142 60 C142 38 122 18 100 18Z" fill="#147855"/><circle cx="100" cy="60" r="18" fill="white"/><circle cx="100" cy="57" r="7" fill="#147855"/><path d="M72 136 Q100 126 128 136" stroke="#147855" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.4"/></svg>`,

gustar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#fff0f0"/><path d="M100 112 L44 60 C32 48 32 30 46 20 C60 10 80 16 100 40 C120 16 140 10 154 20 C168 30 168 48 156 60Z" fill="#cf142b"/><circle cx="62" cy="22" r="6" fill="#ff7828"/><circle cx="138" cy="22" r="6" fill="#ff7828"/><circle cx="100" cy="14" r="5" fill="#ff7828"/><path d="M83 82 Q100 94 117 82" stroke="white" stroke-width="3.5" fill="none" stroke-linecap="round" opacity="0.8"/></svg>`,

doler: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#fff0f0"/><circle cx="82" cy="52" r="22" fill="white" stroke="#cf142b" stroke-width="3.5"/><circle cx="75" cy="47" r="3.5" fill="#cf142b"/><circle cx="89" cy="47" r="3.5" fill="#cf142b"/><path d="M73 62 Q82 56 91 62" stroke="#cf142b" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M52 128 Q82 92 112 128" stroke="#cf142b" stroke-width="7" fill="none" stroke-linecap="round"/><polygon points="130,18 134,32 148,32 137,41 141,55 130,46 119,55 123,41 112,32 126,32" fill="#ff7828" opacity="0.9"/></svg>`,

molestar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#fff8e8"/><circle cx="100" cy="65" r="38" fill="white" stroke="#ff7828" stroke-width="3.5"/><circle cx="87" cy="57" r="4" fill="#333"/><circle cx="113" cy="57" r="4" fill="#333"/><path d="M86 58 L82 53 M114 58 L118 53" stroke="#333" stroke-width="2" stroke-linecap="round"/><path d="M86 78 Q100 70 114 78" stroke="#ff7828" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 30 Q50 24 40 18 Q50 12 40 6" stroke="#ff7828" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M160 30 Q150 24 160 18 Q150 12 160 6" stroke="#ff7828" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M28 75 Q38 69 28 63" stroke="#ff7828" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M172 75 Q162 69 172 63" stroke="#ff7828" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`,

apetecer: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#fff8e8"/><ellipse cx="100" cy="100" rx="56" ry="16" fill="#ff7828" opacity="0.18"/><rect x="54" y="84" width="92" height="22" rx="5" fill="#e06000" opacity="0.75"/><ellipse cx="100" cy="84" rx="46" ry="24" fill="white" stroke="#ff7828" stroke-width="3"/><ellipse cx="100" cy="77" rx="30" ry="14" fill="#ffd9a0"/><path d="M80 42 Q80 28 88 28 Q88 20 100 20 Q112 20 112 28 Q120 28 120 42" fill="none" stroke="#ff7828" stroke-width="3" stroke-linecap="round"/><path d="M154 50 L154 96 M150 61 Q154 67 158 61" stroke="#888" stroke-width="3" stroke-linecap="round" fill="none"/><line x1="164" y1="50" x2="164" y2="96" stroke="#888" stroke-width="3" stroke-linecap="round"/></svg>`,

levantarse: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#fffce8"/><rect x="16" y="92" width="118" height="22" rx="7" fill="#a0855a"/><rect x="16" y="75" width="118" height="20" rx="5" fill="#e8d0b0"/><circle cx="80" cy="57" r="18" fill="#ff7828"/><path d="M56 118 Q80 85 104 95 Q116 86 134 95" stroke="#ff7828" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="162" cy="34" r="22" fill="#ffeb3b" opacity="0.9"/><path d="M162 6 L162 13 M180 13 L175 18 M190 32 L183 34 M180 55 L175 50 M162 62 L162 55 M144 55 L149 50 M134 32 L141 34 M144 13 L149 18" stroke="#ff9800" stroke-width="2.5" stroke-linecap="round"/></svg>`,

ducharse: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#e8f4ff"/><path d="M118 18 L118 45" stroke="#1565c0" stroke-width="7" stroke-linecap="round"/><ellipse cx="118" cy="52" rx="18" ry="9" fill="#1565c0"/><path d="M100 60 L102 76 M108 58 L112 75 M116 58 L118 75 M124 58 L126 75 M132 58 L134 76" stroke="#1565c0" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/><circle cx="65" cy="58" r="18" fill="#002a8f" opacity="0.85"/><path d="M43 120 Q65 86 87 120" stroke="#002a8f" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="106" cy="96" r="4" fill="#1565c0" opacity="0.6"/><circle cx="116" cy="107" r="3.5" fill="#1565c0" opacity="0.5"/><circle cx="100" cy="109" r="3" fill="#1565c0" opacity="0.55"/></svg>`,

acordarse: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#f0f0ff"/><circle cx="88" cy="70" r="38" fill="#dce7ff" stroke="#002a8f" stroke-width="3"/><path d="M64 70 C64 50 76 36 88 36 C100 36 112 50 112 70" fill="white"/><path d="M68 70 L68 76 L108 76 L108 70" fill="white"/><line x1="74" y1="74" x2="102" y2="74" stroke="#002a8f" stroke-width="2" opacity="0.5"/><circle cx="152" cy="42" r="22" fill="#fff9c4" stroke="#ffa000" stroke-width="3"/><path d="M145 45 L152 32 L159 45 M145 49 L159 49" stroke="#ffa000" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><line x1="130" y1="60" x2="142" y2="52" stroke="#ffa000" stroke-width="2.5" stroke-linecap="round"/></svg>`,

caerse: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#fff0e8"/><circle cx="126" cy="38" r="20" fill="#cf142b"/><circle cx="120" cy="33" r="7" fill="white" opacity="0.2"/><line x1="104" y1="62" x2="148" y2="72" stroke="#cf142b" stroke-width="7" stroke-linecap="round"/><line x1="96" y1="75" x2="110" y2="115" stroke="#cf142b" stroke-width="6" stroke-linecap="round"/><line x1="126" y1="80" x2="150" y2="112" stroke="#cf142b" stroke-width="6" stroke-linecap="round"/><path d="M50 44 L60 34 M40 58 L55 52 M56 40 L64 54" stroke="#ff7828" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/><ellipse cx="110" cy="126" rx="38" ry="6" fill="#cf142b" opacity="0.2"/></svg>`,

quedar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" rx="14" fill="#e8f5e8"/><circle cx="55" cy="52" r="17" fill="#002a8f"/><path d="M30 118 Q55 82 80 118" stroke="#002a8f" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="145" cy="52" r="17" fill="#cf142b"/><path d="M120 118 Q145 82 170 118" stroke="#cf142b" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="78" y="24" width="44" height="40" rx="7" fill="white" stroke="#147855" stroke-width="2.5"/><rect x="78" y="24" width="44" height="12" rx="5" fill="#147855"/><line x1="87" y1="46" x2="113" y2="46" stroke="#147855" stroke-width="2"/><line x1="87" y1="55" x2="106" y2="55" stroke="#147855" stroke-width="2"/><circle cx="84" cy="20" r="3" fill="#147855"/><circle cx="116" cy="20" r="3" fill="#147855"/></svg>`,

};

/* ══════════════════════════════════════════
   RENDERIZAÇÃO DO BARALHO
   ══════════════════════════════════════════ */
function buildCardFront(card) {
  const color = TENSE_COLORS[card.tense] || '#002a8f';
  const icon  = TENSE_ICONS[card.tense]  || '🃏';
  return `
<div class="cf-stripe" style="background:${color}"></div>
<div class="cf-tag" style="color:${color}">${icon} ${card.label}</div>
<div class="cf-img">${VERB_IMAGES[card.verb.toLowerCase()] || card.emoji}</div>
<div class="cf-verb">${card.verb}</div>
<div class="cf-tense" style="color:${color}">${card.label}</div>
<div class="cf-tagline">${card.tagline}</div>
<div class="cf-level">Nível ${card.level}</div>
<div class="cf-xp">+${card.xp} XP</div>
<div class="cf-hint">clique ou pressione Espaço para revelar</div>
<button class="cf-play" onclick="speakCurrentPhrase();event.stopPropagation()" title="Ouvir frase de exemplo">🔊</button>`;
}

function buildCardBack(card) {
  const color = TENSE_COLORS[card.tense] || '#002a8f';
  const key   = `${DECK.verbKey}_${DECK.cardIdx}`;
  const done  = DECK.earned[key];
  return `
<div class="cb-header">
  <div class="cb-header-stripe" style="background:${color}"></div>
  <div>
    <div class="cb-hverb">${card.verb} — ${card.label}</div>
    <div class="cb-htense" style="color:${color}">${card.tagline}</div>
  </div>
</div>
<div class="cb-body">
  <div class="cb-block">
    <div class="cb-block-title">📖 Explicação</div>
    <div class="cb-block-text">${card.explain}</div>
  </div>
  <div class="cb-block">
    <div class="cb-block-title">🧩 Estrutura <button class="cb-play-btn" onclick="speakCurrentConj();event.stopPropagation()">🔊</button></div>
    <div class="cb-block-text cb-conj" style="color:${color}">${card.conjBase.replace(/\n/g,'<br>')}</div>
    <div class="cb-block-text" style="margin-top:4px">${card.struct}</div>
  </div>
  <div class="cb-block">
    <div class="cb-block-title">💬 Exemplo <button class="cb-play-btn" onclick="speakCurrentPhrase();event.stopPropagation()">🔊</button></div>
    <div class="cb-block-text cb-phrase">${card.phrase}</div>
    <div class="cb-block-text cb-tr">${card.tr}</div>
  </div>
  <div class="cb-block">
    <div class="cb-block-title">🧠 Memória</div>
    <div class="cb-block-text">${card.mem}</div>
  </div>
  <div class="cb-block cb-challenge">
    <div class="cb-block-title">⚡ Mini-Desafio</div>
    <div class="cb-block-text">${card.challenge}</div>
  </div>
  <div class="cb-block cb-mission">
    <div class="cb-block-title">🎯 Missão Prática</div>
    <div class="cb-block-text">${card.mission}</div>
  </div>
  <div class="cb-block">
    <div class="cb-block-title">💡 Curiosidade</div>
    <div class="cb-block-text">${card.curiosity}</div>
  </div>
  <button class="cb-xp-earned" style="background:${done ? '#147855' : color}"
    onclick="earnXP(event, ${card.xp})">
    ${done ? '✅ +' + card.xp + ' XP ganho!' : '⚡ Ganhar +' + card.xp + ' XP'}
  </button>
</div>`;
}

function renderCard() {
  const cards = CARD_DATA[DECK.verbKey];
  const card  = cards[DECK.cardIdx];
  const front = document.getElementById('card-front');
  const back  = document.getElementById('card-back');
  const inner = document.getElementById('card-inner');
  const count = document.getElementById('card-count');
  const prevB = document.getElementById('btn-prev');
  const nextB = document.getElementById('btn-next');
  const color = TENSE_COLORS[card.tense] || '#002a8f';

  if (front) front.innerHTML = buildCardFront(card);
  if (back)  back.innerHTML  = buildCardBack(card);

  DECK.flipped = false;
  if (inner) inner.classList.remove('flipped');

  const flipBtn = document.getElementById('btn-flip');
  if (flipBtn) flipBtn.style.background = color;

  if (count)  count.textContent = `${DECK.cardIdx + 1} / ${cards.length}`;
  if (prevB)  prevB.disabled    = DECK.cardIdx === 0;
  if (nextB)  nextB.disabled    = DECK.cardIdx === cards.length - 1;

  buildDots();
}

function buildDots() {
  const el    = document.getElementById('deck-page-dots');
  const cards = CARD_DATA[DECK.verbKey];
  if (!el) return;
  el.innerHTML = cards.map((_, i) => {
    const key  = `${DECK.verbKey}_${i}`;
    const cls  = DECK.earned[key] ? 'done' : (i === DECK.cardIdx ? 'active' : '');
    return `<div class="deck-dot ${cls}" onclick="jumpCard(${i})"></div>`;
  }).join('');
}

function buildVerbSelector() {
  const el = document.getElementById('verb-selector');
  if (!el) return;
  el.innerHTML = VERB_GROUPS.map(v => {
    const cards  = CARD_DATA[v.key] ? CARD_DATA[v.key].length : 0;
    const earned = cards > 0
      ? CARD_DATA[v.key].filter((_, i) => DECK.earned[`${v.key}_${i}`]).length
      : 0;
    const badge  = cards > 0
      ? `<span class="vsel-prog ${earned === cards ? 'done' : ''}">${earned}/${cards}</span>`
      : '';
    return `
<button class="vsel-btn ${v.key === DECK.verbKey ? 'active' : ''}"
  ${v.available ? `onclick="selectVerb('${v.key}')"` : 'disabled style="opacity:.4"'}>
  ${v.label}${badge}
</button>`;
  }).join('');
}

/* ══════════════════════════════════════════
   AÇÕES DO BARALHO
   ══════════════════════════════════════════ */
function flipCard() {
  const inner = document.getElementById('card-inner');
  if (!inner) return;
  DECK.flipped = !DECK.flipped;
  inner.classList.toggle('flipped', DECK.flipped);
}

function nextCard() {
  const cards = CARD_DATA[DECK.verbKey];
  if (DECK.cardIdx < cards.length - 1) {
    DECK.cardIdx++;
    renderCard();
  }
}

function prevCard() {
  if (DECK.cardIdx > 0) {
    DECK.cardIdx--;
    renderCard();
  }
}

function jumpCard(idx) {
  DECK.cardIdx = idx;
  renderCard();
}

function selectVerb(key) {
  if (!CARD_DATA[key]) return;
  DECK.verbKey = key;
  DECK.cardIdx = 0;
  DECK.flipped = false;
  const grp = VERB_GROUPS.find(v => v.key === key);
  const title = document.getElementById('deck-page-title');
  const group = document.getElementById('deck-page-group');
  if (title && grp) title.textContent = grp.label;
  if (group && grp) group.textContent = grp.group;
  buildVerbSelector();
  if (DECK.tenseFilter) jumpToTenseCard();
  else renderCard();
}

/* ── helpers de gamificação ─────────────────── */
function checkUnlocks(prevXP) {
  return MODULES.filter(m => m.xpReq > 0 && prevXP < m.xpReq && STATE.xp >= m.xpReq);
}

function launchConfetti() {
  const colors = ['#002a8f','#cf142b','#ff7828','#147855','#ffeb3b','#6b21a8','#1565c0'];
  const wrap   = document.createElement('div');
  wrap.className = 'confetti-wrap';
  document.body.appendChild(wrap);
  for (let i = 0; i < 52; i++) {
    const p   = document.createElement('div');
    const ang = Math.random() * Math.PI * 2;
    const r   = 70 + Math.random() * 170;
    p.className = 'confetti-p';
    p.style.cssText = [
      `left:${36 + Math.random() * 28}%`,
      `top:${42 + Math.random() * 12}%`,
      `background:${colors[i % colors.length]}`,
      `width:${5 + Math.random() * 7}px`,
      `height:${4 + Math.random() * 9}px`,
      `border-radius:${Math.random() > .4 ? '50%' : '2px'}`,
      `--tx:${(Math.cos(ang) * r).toFixed(1)}px`,
      `--ty:${(Math.sin(ang) * r - 90).toFixed(1)}px`,
      `--rot:${(Math.random() * 720 - 360).toFixed(0)}deg`,
      `animation-delay:${(Math.random() * .35).toFixed(2)}s`,
      `animation-duration:${(.85 + Math.random() * .65).toFixed(2)}s`,
    ].join(';');
    wrap.appendChild(p);
  }
  setTimeout(() => wrap.remove(), 2400);
}

function showToast(main, sub, color) {
  const el = document.createElement('div');
  el.className = 'xp-toast';
  el.style.setProperty('--tc', color || 'var(--blue)');
  el.innerHTML = `<span class="toast-main">${main}</span>${sub ? `<span class="toast-sub">${sub}</span>` : ''}`;
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('show')));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 2800);
}

/* ── earnXP ─────────────────────────────────── */
function earnXP(evt, amount) {
  evt.stopPropagation();
  const key = `${DECK.verbKey}_${DECK.cardIdx}`;
  if (DECK.earned[key]) return;

  const prevXP    = STATE.xp;
  const prevLevel = getLevelName(prevXP);

  DECK.earned[key] = true;

  // Progresso geral (% de cartas ganhas)
  const totalEarned = Object.keys(DECK.earned).length;
  STATE.progress[1] = Math.round((totalEarned / 91) * 100);

  addXP(amount);  // atualiza STATE.xp e a barra XP

  const newUnlocks = checkUnlocks(prevXP);
  saveState();
  checkBadges();

  // Re-render UI afetado
  const card = CARD_DATA[DECK.verbKey][DECK.cardIdx];
  const back = document.getElementById('card-back');
  if (back) back.innerHTML = buildCardBack(card);
  buildDots();
  buildVerbSelector();
  renderSidebarModules();
  renderGrid('home-mods-grid');
  renderGrid('map-mods-grid');

  // 🎉 Celebrações
  launchConfetti();
  playXPSound();

  const newLevel = getLevelName(STATE.xp);
  if (newLevel !== prevLevel) {
    setTimeout(() => showToast('🏆 Level Up!', newLevel, '#ff7828'), 450);
  }
  newUnlocks.forEach((mod, i) => {
    setTimeout(() => {
      showToast(`🔓 Módulo ${mod.id} desbloqueado!`, mod.name, mod.color);
      playUnlockSound();
    }, 900 + i * 1500);
  });
}

/* ══════════════════════════════════════════
   QUIZ — MODOS E ESTADO
   ══════════════════════════════════════════ */
const QUIZ_MODES = [
  { id:'mix',       icon:'🎲', name:'Mix Explosivo',  color:'#ff7828', desc:'Todos os tipos misturados — o máximo desafio!' },
  { id:'tense',     icon:'⏰', name:'Tempo Verbal',    color:'#147855', desc:'Identifique o tempo verbal pelo exemplo em espanhol' },
  { id:'translate', icon:'🌐', name:'Tradução',        color:'#1565c0', desc:'Escolha a tradução correta para o português' },
  { id:'verb',      icon:'🔍', name:'Qual o Verbo?',   color:'#6b21a8', desc:'Leia a dica e identifique de qual verbo se trata' },
];

const QUIZ = {
  mode:      null,
  questions: [],
  current:   0,
  score:     0,
  xpEarned:  0,
  answered:  false,
};

/* ── Utilitários de quiz ─────────────────────── */
function getAllCards() {
  const all = [];
  for (const key of Object.keys(CARD_DATA)) {
    CARD_DATA[key].forEach(card => all.push({ ...card, _key: key }));
  }
  return all;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function makeQuizOptions(correct, pool, getVal, count = 4) {
  const seen = new Set([correct]);
  const distractors = [];
  for (const c of shuffle(pool)) {
    if (distractors.length >= count - 1) break;
    const v = getVal(c);
    if (!seen.has(v)) { seen.add(v); distractors.push(v); }
  }
  const opts = shuffle([correct, ...distractors]);
  return { options: opts, correct: opts.indexOf(correct) };
}

function buildQuestion(card, allCards, type) {
  if (type === 'tense') {
    const { options, correct } = makeQuizOptions(card.label, allCards, c => c.label);
    return {
      type, qLabel: '⏰ Tempo Verbal', qColor: '#147855',
      prompt:   `<div class="qz-phrase">"${card.phrase}"</div>`,
      context:  `<div class="qz-ctx">Verbo: <strong>${card.verb}</strong></div>`,
      question: 'Qual é o tempo verbal desta frase?',
      options, correct, xp: 15,
    };
  }
  if (type === 'translate') {
    const { options, correct } = makeQuizOptions(card.tr, allCards, c => c.tr);
    return {
      type, qLabel: '🌐 Tradução', qColor: '#1565c0',
      prompt:   `<div class="qz-phrase">"${card.phrase}"</div>`,
      context:  `<div class="qz-ctx">${card.verb} · ${card.label}</div>`,
      question: 'Qual é a tradução correta para o português?',
      options, correct, xp: 15,
    };
  }
  if (type === 'verb') {
    const { options, correct } = makeQuizOptions(card.verb, allCards, c => c.verb);
    return {
      type, qLabel: '🔍 Identifique o Verbo', qColor: '#6b21a8',
      prompt:   `<div class="qz-phrase">"${card.tagline}"</div>`,
      context:  `<div class="qz-ctx">${card.label} · ex.: "${card.phrase}"</div>`,
      question: 'De qual verbo estamos falando?',
      options, correct, xp: 20,
    };
  }
}

function generateQuiz(mode, count = 10) {
  const all   = getAllCards();
  const types = mode === 'mix' ? ['tense', 'translate', 'verb'] : [mode];
  return shuffle(all).slice(0, count).map((card, i) =>
    buildQuestion(card, all, types[i % types.length])
  );
}

/* ── Renderização do Quiz ────────────────────── */
function renderQuizHome() {
  // Stats bar
  const statsEl = document.getElementById('quiz-stats-bar');
  if (statsEl) {
    const qs = STATE.quizStats || {};
    statsEl.innerHTML = `
<div class="qz-stat"><span class="qz-stat-n">${qs.totalPlayed || 0}</span><span class="qz-stat-l">Quizzes</span></div>
<div class="qz-stat"><span class="qz-stat-n">${qs.bestScore || 0}/10</span><span class="qz-stat-l">Recorde</span></div>
<div class="qz-stat"><span class="qz-stat-n">${qs.totalXP || 0}</span><span class="qz-stat-l">XP de Quiz</span></div>`;
  }
  // Mode cards
  const modesEl = document.getElementById('quiz-modes');
  if (modesEl) {
    modesEl.innerHTML = QUIZ_MODES.map(m => `
<div class="qz-mode-card" style="--qmc:${m.color}" onclick="startQuiz('${m.id}')">
  <div class="qz-mode-icon">${m.icon}</div>
  <div class="qz-mode-name">${m.name}</div>
  <div class="qz-mode-desc">${m.desc}</div>
  <button class="qz-mode-btn" tabindex="-1">Começar →</button>
</div>`).join('');
  }
  // Show home, hide arena/results
  const home    = document.getElementById('quiz-home');
  const arena   = document.getElementById('quiz-arena');
  const results = document.getElementById('quiz-results');
  if (home)    home.style.display    = '';
  if (arena)   arena.style.display   = 'none';
  if (results) results.style.display = 'none';
}

function startQuiz(mode) {
  QUIZ.mode      = mode;
  QUIZ.questions = generateQuiz(mode);
  QUIZ.current   = 0;
  QUIZ.score     = 0;
  QUIZ.xpEarned  = 0;
  QUIZ.answered  = false;

  document.getElementById('quiz-home').style.display    = 'none';
  document.getElementById('quiz-results').style.display = 'none';
  document.getElementById('quiz-arena').style.display   = '';

  renderQuestion();
}

function renderQuestion() {
  const q    = QUIZ.questions[QUIZ.current];
  const n    = QUIZ.current + 1;
  const fill = document.getElementById('qz-prog-fill');
  const txt  = document.getElementById('qz-prog-txt');
  const xpEl = document.getElementById('qz-session-xp');

  if (fill) fill.style.width = ((n - 1) / QUIZ.questions.length * 100) + '%';
  if (txt)  txt.textContent  = `${n} / ${QUIZ.questions.length}`;
  if (xpEl) xpEl.textContent = `+${QUIZ.xpEarned} XP`;

  QUIZ.answered = false;

  const body = document.getElementById('qz-body');
  if (!body) return;
  body.innerHTML = `
<div class="qz-q-label" style="color:${q.qColor}">${q.qLabel}</div>
<div class="qz-q-card">
  ${q.prompt}
  ${q.context}
</div>
<div class="qz-q-ask">${q.question}</div>
<div class="qz-options" id="qz-options">
  ${q.options.map((opt, i) => `
  <button class="qz-opt" onclick="answerQuestion(${i})" data-idx="${i}">
    <span class="qz-opt-letter">${['A','B','C','D'][i]}</span>
    <span class="qz-opt-text">${opt}</span>
  </button>`).join('')}
</div>`;
}

function answerQuestion(idx) {
  if (QUIZ.answered) return;
  QUIZ.answered = true;

  const q    = QUIZ.questions[QUIZ.current];
  const btns = document.querySelectorAll('.qz-opt');
  const right = idx === q.correct;

  btns.forEach(b => { b.disabled = true; });
  if (btns[q.correct]) btns[q.correct].classList.add('correct');
  if (!right && btns[idx]) btns[idx].classList.add('wrong');

  if (!right) playWrongSound();

  if (right) {
    QUIZ.score++;
    QUIZ.xpEarned += q.xp;
    const prevXP    = STATE.xp;
    const prevLevel = getLevelName(prevXP);
    addXP(q.xp);
    const newUnlocks = checkUnlocks(prevXP);
    saveState();
    checkBadges();
    const xpEl = document.getElementById('qz-session-xp');
    if (xpEl) xpEl.textContent = `+${QUIZ.xpEarned} XP`;
    launchConfetti();
    playXPSound();
    const newLevel = getLevelName(STATE.xp);
    if (newLevel !== prevLevel) {
      setTimeout(() => showToast('🏆 Level Up!', newLevel, '#ff7828'), 450);
    }
    newUnlocks.forEach((mod, i) => {
      setTimeout(() => {
        showToast(`🔓 Módulo ${mod.id} desbloqueado!`, mod.name, mod.color);
        playUnlockSound();
      }, 900 + i * 1500);
    });
  }

  setTimeout(() => {
    QUIZ.current++;
    if (QUIZ.current >= QUIZ.questions.length) finishQuiz();
    else renderQuestion();
  }, 1400);
}

function finishQuiz() {
  const fill = document.getElementById('qz-prog-fill');
  const txt  = document.getElementById('qz-prog-txt');
  if (fill) fill.style.width = '100%';
  if (txt)  txt.textContent  = `${QUIZ.questions.length} / ${QUIZ.questions.length}`;

  if (!STATE.quizStats) STATE.quizStats = { totalPlayed:0, bestScore:0, totalXP:0 };
  STATE.quizStats.totalPlayed++;
  STATE.quizStats.bestScore = Math.max(STATE.quizStats.bestScore, QUIZ.score);
  STATE.quizStats.totalXP  += QUIZ.xpEarned;
  saveState();

  document.getElementById('quiz-arena').style.display   = 'none';
  document.getElementById('quiz-results').style.display = '';

  const pct   = QUIZ.score / QUIZ.questions.length;
  const stars = pct >= .9 ? '⭐⭐⭐⭐⭐' : pct >= .7 ? '⭐⭐⭐⭐' : pct >= .5 ? '⭐⭐⭐' : pct >= .3 ? '⭐⭐' : '⭐';
  const msg   = pct === 1   ? '🏆 Perfeito! Você é uma lenda Ruta Maestra!'
              : pct >= .8   ? '🎉 Excelente! Você domina os verbos espanhóis!'
              : pct >= .6   ? '💪 Muito bem! Continue praticando!'
              : pct >= .4   ? '📚 Bom esforço! Revise as cartas e tente novamente.'
              :               '🌱 Não desista! Estude as cartas e volte para o desafio!';
  const modeName = (QUIZ_MODES.find(m => m.id === QUIZ.mode) || {}).name || 'Quiz';

  document.getElementById('qz-results-content').innerHTML = `
<div class="qz-res-header">
  <div class="qz-res-mode">${modeName}</div>
  <div class="qz-res-stars">${stars}</div>
  <div class="qz-res-score">${QUIZ.score}<span class="qz-res-total">/${QUIZ.questions.length}</span></div>
  <div class="qz-res-label">Respostas Corretas</div>
</div>
<div class="qz-res-xp">+${QUIZ.xpEarned} XP conquistados nesta rodada!</div>
<div class="qz-res-msg">${msg}</div>
<div class="qz-res-btns">
  <button class="btn-primary" onclick="startQuiz('${QUIZ.mode}')">🔁 Jogar Novamente</button>
  <button class="btn-outline" onclick="exitQuiz()">← Escolher Modo</button>
</div>`;

  if (QUIZ.score >= 8) launchConfetti();
}

function exitQuiz() {
  document.getElementById('quiz-arena').style.display   = 'none';
  document.getElementById('quiz-results').style.display = 'none';
  document.getElementById('quiz-home').style.display    = '';
  renderQuizHome();
}

/* ══════════════════════════════════════════
   CONQUISTAS — BADGES
   ══════════════════════════════════════════ */
const BADGES = [
  {
    id:   'first_card',
    icon: '🌱',
    name: 'Primeira Carta',
    desc: 'Ganhou XP pela primeira vez — bem-vindo ao baralho!',
    check: () => Object.keys(DECK.earned).length >= 1,
  },
  {
    id:   'xp_100',
    icon: '⚡',
    name: '100 XP',
    desc: 'Acumulou os primeiros 100 pontos de experiência',
    check: () => STATE.xp >= 100,
  },
  {
    id:   'xp_500',
    icon: '🏅',
    name: '500 XP',
    desc: 'Acumulou 500 XP — você está evoluindo rápido!',
    check: () => STATE.xp >= 500,
  },
  {
    id:   'xp_1000',
    icon: '🏆',
    name: '1000 XP',
    desc: 'Acumulou 1000 XP — nível avançado alcançado!',
    check: () => STATE.xp >= 1000,
  },
  {
    id:   'hablar_master',
    icon: '🗣️',
    name: 'Hablar Expert',
    desc: 'Completou todas as 7 cartas do verbo HABLAR',
    check: () => CARD_DATA.hablar && CARD_DATA.hablar.every((_, i) => DECK.earned[`hablar_${i}`]),
  },
  {
    id:   'five_verbs',
    icon: '📚',
    name: 'Explorador',
    desc: 'Estudou cartas de pelo menos 5 verbos diferentes',
    check: () => {
      const verbs = new Set(Object.keys(DECK.earned).map(k => k.split('_').slice(0, -1).join('_')));
      return verbs.size >= 5;
    },
  },
  {
    id:   'collector_50',
    icon: '🃏',
    name: 'Colecionador',
    desc: 'Ganhou XP em 50 cartas do baralho',
    check: () => Object.keys(DECK.earned).length >= 50,
  },
  {
    id:   'all_91',
    icon: '👑',
    name: 'Mestre Supremo',
    desc: 'Conquistou todas as 91 cartas — lenda total!',
    check: () => Object.keys(DECK.earned).length >= 91,
  },
  {
    id:   'first_quiz',
    icon: '⚔️',
    name: 'Primeira Batalha',
    desc: 'Completou seu primeiro quiz na Arena',
    check: () => (STATE.quizStats || {}).totalPlayed >= 1,
  },
  {
    id:   'perfect_quiz',
    icon: '💯',
    name: 'Quiz Perfeito',
    desc: 'Acertou 10/10 em um quiz — perfeição!',
    check: () => (STATE.quizStats || {}).bestScore >= 10,
  },
  {
    id:   'streak_3',
    icon: '🔥',
    name: 'Chama Viva',
    desc: 'Estudou 3 dias seguidos',
    check: () => STATE.streak >= 3,
  },
  {
    id:   'streak_7',
    icon: '🌋',
    name: 'Semana de Fogo',
    desc: 'Estudou 7 dias seguidos — dedicação total!',
    check: () => STATE.streak >= 7,
  },
];

function checkBadges(silent = false) {
  if (!STATE.badges) STATE.badges = [];
  const newlyUnlocked = [];
  for (const badge of BADGES) {
    if (!STATE.badges.includes(badge.id) && badge.check()) {
      STATE.badges.push(badge.id);
      newlyUnlocked.push(badge);
    }
  }
  if (newlyUnlocked.length > 0) {
    saveState();
    if (!silent) {
      newlyUnlocked.forEach((badge, i) => {
        setTimeout(() => showToast(`🏅 Conquista desbloqueada!`, badge.name, '#ff7828'), 700 + i * 1500);
      });
    }
    if (STATE.section === 'conquistas') renderBadges();
  }
}

function renderBadges() {
  const el = document.getElementById('badges-grid');
  if (!el) return;
  const earned = STATE.badges || [];
  const done   = earned.length;
  const total  = BADGES.length;

  el.innerHTML = `
<div class="badges-stats-row">
  <span class="bdg-cnt">${done}</span>
  <span class="bdg-sep">/</span>
  <span class="bdg-total">${total}</span>
  <span class="bdg-lbl">conquistas desbloqueadas</span>
  <div class="bdg-prog-wrap"><div class="bdg-prog-fill" style="width:${Math.round(done/total*100)}%"></div></div>
</div>
<div class="badges-cards">
${BADGES.map(badge => {
  const unlocked = earned.includes(badge.id);
  return `
<div class="badge-card ${unlocked ? 'badge-unlocked' : 'badge-locked'}">
  ${unlocked ? '<div class="badge-check">✓</div>' : ''}
  <div class="badge-icon">${unlocked ? badge.icon : '🔒'}</div>
  <div class="badge-name">${badge.name}</div>
  <div class="badge-desc">${unlocked ? badge.desc : '???'}</div>
</div>`;
}).join('')}
</div>`;
}

/* ══════════════════════════════════════════
   NAVEGAÇÃO MÓDULO → CARTAS
   ══════════════════════════════════════════ */

// Mapa: id do módulo → label da carta correspondente
const MODULE_CARD_LABELS = {
  1: 'Presente',
  3: 'Pret. Imperfecto',
  4: 'Pret. Indefinido',
  5: 'Futuro',
  7: 'Subj. Presente',
  9: 'Imperativo',
};

function navToModule(modId) {
  DECK.tenseFilter = MODULE_CARD_LABELS[modId] || null;
  navTo('cards');
  updateTenseBanner();
  if (DECK.tenseFilter) jumpToTenseCard();
}

function jumpToTenseCard() {
  if (!DECK.tenseFilter) return;
  const cards = CARD_DATA[DECK.verbKey];
  if (!cards) return;
  const idx = cards.findIndex(c => c.label === DECK.tenseFilter);
  if (idx >= 0) { DECK.cardIdx = idx; DECK.flipped = false; renderCard(); }
}

function updateTenseBanner() {
  const el = document.getElementById('tense-banner');
  if (!el) return;
  if (!DECK.tenseFilter) { el.style.display = 'none'; el.innerHTML = ''; return; }
  const cards = CARD_DATA[DECK.verbKey];
  const card  = cards ? cards.find(c => c.label === DECK.tenseFilter) : null;
  const color = card ? (TENSE_COLORS[card.tense] || 'var(--blue)') : 'var(--blue)';
  const icon  = card ? (TENSE_ICONS[card.tense]  || '📚')          : '📚';
  el.style.display = '';
  el.innerHTML = `
<div class="tense-banner-inner" style="--tbc:${color}">
  <span class="tb-icon">${icon}</span>
  <span class="tb-text">Modo Módulo — <strong>${DECK.tenseFilter}</strong> · troque o verbo ao lado</span>
  <button class="tb-close" onclick="clearTenseFilter()">✕</button>
</div>`;
}

function clearTenseFilter() {
  DECK.tenseFilter = null;
  updateTenseBanner();
}

/* ══════════════════════════════════════════
   ÁUDIO — FALA E SONS
   ══════════════════════════════════════════ */
const SPEECH = { supported: 'speechSynthesis' in window };

function speak(text, lang = 'es-ES') {
  if (!SPEECH.supported) return;
  window.speechSynthesis.cancel();
  const utter    = new SpeechSynthesisUtterance(text);
  utter.lang     = lang;
  utter.rate     = 0.88;
  utter.pitch    = 1.0;
  window.speechSynthesis.speak(utter);
}

function speakCurrentPhrase() {
  const card = CARD_DATA[DECK.verbKey]?.[DECK.cardIdx];
  if (card) speak(card.phrase);
}

function speakCurrentConj() {
  const card = CARD_DATA[DECK.verbKey]?.[DECK.cardIdx];
  if (!card) return;
  const clean = card.conjBase.replace(/·/g, ',').replace(/\n/g, '. ');
  speak(clean);
}

/* ── Sons de feedback (Web Audio API) ─────── */
function playTone(freq, dur = 0.12, type = 'sine', vol = 0.2) {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const osc  = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + dur);
  } catch (_) {}
}

function playXPSound() {
  playTone(523, 0.10);
  setTimeout(() => playTone(659, 0.10), 80);
  setTimeout(() => playTone(784, 0.18), 160);
}

function playWrongSound() {
  playTone(300, 0.10, 'square', 0.14);
  setTimeout(() => playTone(220, 0.14, 'square', 0.11), 110);
}

function playUnlockSound() {
  playTone(523, 0.08);
  setTimeout(() => playTone(659, 0.08), 90);
  setTimeout(() => playTone(784, 0.08), 180);
  setTimeout(() => playTone(1047, 0.22), 270);
}

/* ══════════════════════════════════════════
   TECLADO
   ══════════════════════════════════════════ */
document.addEventListener('keydown', e => {
  // Quiz: teclas A/B/C/D ou 1/2/3/4 para responder
  if (STATE.section === 'quiz' && QUIZ.questions.length > 0 && QUIZ.current < QUIZ.questions.length && !QUIZ.answered) {
    const map = { '1':0, '2':1, '3':2, '4':3, 'a':0, 'b':1, 'c':2, 'd':3 };
    const idx = map[e.key.toLowerCase()];
    if (idx !== undefined) { e.preventDefault(); answerQuestion(idx); }
    return;
  }
  if (STATE.section !== 'cards') return;
  if (e.key === ' ' || e.key === 'Enter')  { e.preventDefault(); flipCard(); }
  if (e.key === 'ArrowRight') nextCard();
  if (e.key === 'ArrowLeft')  prevCard();
});

/* ══════════════════════════════════════════
   INIT BARALHO
   ══════════════════════════════════════════ */
function initCards() {
  buildVerbSelector();
  renderCard();
  updateTenseBanner();
}

document.addEventListener('DOMContentLoaded', init);
