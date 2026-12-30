/* Game corner: answer questions to walk to school, collect coins, and spend them on a character.
   #games is the list, #games-play the game, #games-character the designer.
   Questions are in questions.js, drawings in character.js. Coins are only for play: they cannot be bought. */
(function () {
  const { L, T, esc, icon } = UI, V = window.Views, $ = id => document.getElementById(id);
  const S = s => { const [en, ta] = s.split('|'); return L(en, ta || en); };
  const PER = 10, PAIR = 3, STREAK = 5, FINISH = 10; // coins: a right answer, a pair, every third right in a row, reaching school
  const LEN = 8;
  const TYPES = [['mix', 'Mixed|கலவை', 'game'], ['mcq', 'Multiple choice|பலவுள் தெரிக', 'grid'], ['fill', 'Fill in the blanks|கோடிட்ட இடம்', 'pen'], ['match', 'Match|பொருத்துக', 'link'], ['tf', 'True or false|சரியா தவறா', 'check']];
  const typeName = t => S(TYPES.find(x => x[0] === t)[1]);

  /* ---------- what a player keeps ---------- */
  const fresh = () => ({ coins: 0, owned: [], wear: {}, stars: {} });
  let guest = fresh();
  const game = () => (App.user ? { ...fresh(), ...Store.get(App.user).game } : guest);
  const change = fn => (App.user ? Store.change(App.user, d => { d.game = { ...fresh(), ...d.game }; fn(d.game); }) : fn(guest));
  // Coins won before logging in move into the account.
  function adopt() {
    const g = guest; guest = fresh(); if (!App.user || !(g.coins || g.owned.length || Object.keys(g.wear).length)) return;
    change(x => { x.coins += g.coins; x.owned = [...new Set([...x.owned, ...g.owned])]; x.wear = { ...g.wear, ...x.wear }; x.stars = { ...g.stars, ...x.stars }; });
  }
  const has = (slot, id) => { const p = Char.item(slot, id)[3]; return p === 'plus' ? Pay.active() : !p || game().owned.includes(slot + ':' + id); };
  // Plus designs go back in the box when Plus ends.
  const wear = () => { const w = { ...Char.FIRST, ...game().wear }; for (const [s] of Char.SLOTS) if (!has(s, w[s])) w[s] = Char.FIRST[s]; return w; };
  const coinIcon = '<svg class="coin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#d99a1c"/><circle cx="12" cy="12" r="8.5" fill="#ffd35c"/><path d="M12 6.5l1.6 3.5 3.8.4-2.8 2.5.8 3.7-3.4-1.9-3.4 1.9.8-3.7-2.8-2.5 3.8-.4z" fill="#d99a1c"/></svg>';
  const purse = n => `<b class="purse"><span class="sr">${L('Coins', 'நாணயங்கள்')}: </span>${coinIcon}<span id="g-purse">${n}</span></b>`;
  const starRow = n => `<span class="stars" role="img" aria-label="${L(`${n} of 3 stars`, `3-இல் ${n} நட்சத்திரங்கள்`)}">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><path d="M12 2.5l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17.4l-6.1 3.5 1.5-6.8L2.2 9.5l6.9-.7z"/></svg>`).join('')}</span>`;

  /* ---------- the road to school ---------- */
  const tree = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-5 0h10v-40h-10z" fill="#c89a62"/><circle cy="-66" r="34" fill="var(--sky-t)"/><circle cx="-20" cy="-48" r="22" fill="var(--sky-t)"/><circle cx="22" cy="-50" r="20" fill="var(--sky-t)"/></g>`;
  const scene = `<svg class="scene" viewBox="0 0 1200 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="150" cy="60" r="30" fill="var(--sky-s)"/><g fill="var(--sky-w)"><path transform="translate(330 60)" d="M0 40a26 26 0 0 1 8-51 38 38 0 0 1 72-9 30 30 0 0 1 46 26 18 18 0 0 1-2 34z"/><path transform="translate(760 40) scale(.8)" d="M0 40a26 26 0 0 1 8-51 38 38 0 0 1 72-9 30 30 0 0 1 46 26 18 18 0 0 1-2 34z"/></g>
    <path fill="var(--sky-1)" d="M0 190Q180 110 380 170T780 150T1200 170V280H0z"/><path fill="var(--sky-2)" d="M0 220Q260 170 560 205T1200 200V280H0z"/>${tree(90, 232, .8)}${tree(470, 226, .6)}${tree(700, 230, .75)}</svg><i class="road"></i>`;
  const school = '<svg class="school" viewBox="0 0 200 170" aria-hidden="true"><path d="M8 78L34 48H166L192 78z" fill="var(--sky-r)"/><path d="M68 52L100 26 132 52V78H68z" fill="var(--sky-r)"/><path d="M18 76H182V168H18zM78 76V56L100 40 122 56V76z" fill="var(--sky-b)"/><path d="M99 4h3v30h-3z" fill="var(--sky-t)"/><path d="M102 5l24 7-24 8z" fill="#ff8a33"/><g fill="var(--sky-o)"><path d="M32 94h22v22H32zM146 94h22v22h-22zM32 130h22v18H32zM146 130h22v18h-22z"/><path d="M80 168v-48q20-22 40 0v48z"/><circle cx="100" cy="62" r="8"/></g></svg>';
  const at = (k, n) => 9 + k * (69 / n); // how far along the road, in percent

  /* ---------- a game ---------- */
  let G = null, level = null, type = 'mix';
  const levelNow = () => level || QB.levelOf(App.user && App.user.cls ? App.user.cls : App.cls);
  const packsAt = l => QB.PACKS.filter(p => p.id.startsWith(l + '-'));
  const mixUp = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  const packName = id => (id === 'all' ? L('All subjects', 'அனைத்துப் பாடங்கள்') : S(QB.PACKS.find(p => p.id === id).name));
  const length = (id, t, l) => { const p = id === 'all' ? packsAt(l) : [QB.PACKS.find(x => x.id === id)]; return t === 'mix' ? LEN : t === 'match' ? Math.min(3, p.length) : Math.min(LEN, p.reduce((n, x) => n + x[t].length, 0)); };

  function start(id) {
    const l = id === 'all' ? levelNow() : id.split('-')[0], from = id === 'all' ? packsAt(l) : [QB.PACKS.find(p => p.id === id)];
    const make = {
      mcq: ([q, o, a]) => ({ t: 'mcq', q, opts: mixUp(o.map((s, i) => ({ s, ok: i === a }))) }), tf: ([q, ok, fact]) => ({ t: 'tf', q, ok, fact }), fill: ([q, ...a]) => ({ t: 'fill', q, a }),
      match: pairs => ({ t: 'match', pairs, left: mixUp([0, 1, 2, 3]), right: mixUp([0, 1, 2, 3]), done: [], missed: [], sel: null })
    };
    const draw = (t, n) => mixUp(from.flatMap(p => (t === 'match' ? [p.match] : p[t]))).slice(0, n).map(make[t]);
    const steps = type === 'mix' ? [...mixUp([...draw('mcq', 3), ...draw('tf', 2), ...draw('fill', 2)]), ...draw('match', 1)] : draw(type, length(id, type, l));
    G = { id, l, type, steps, i: 0, coins: 0, streak: 0, got: [], said: null, over: false };
    App.go('games-play');
  }
  const award = n => { const c = n * (Pay.active() ? 2 : 1); G.coins += c; change(g => { g.coins += c; }); return c; };
  const right = () => G.got.filter(Boolean).length;

  // Record an answer. said: what the player picked and what to tell them.
  function settle(ok, say) {
    G.got[G.i] = ok; G.streak = ok ? G.streak + 1 : 0;
    const bonus = ok && G.streak % 3 === 0 ? award(STREAK) : 0;
    G.said = { ...say, ok, bonus }; paint(true); const n = $('g-next'); if (n) n.focus({ preventScroll: true });
  }
  const clean = s => s.normalize('NFKC').toLowerCase().replace(/[−–]/g, '-').replace(/^(the|a|an) (?=.)/, '').replace(/[\s,.₹°"'“”]/g, m => (m === '.' ? '.' : '')).replace(/\.$/, '');
  const fits = (step, v) => { const x = clean(v.trim()); return !!x && step.a.flatMap(a => a.split('|')).some(a => clean(a) === x); };

  function next() {
    G.said = null; G.i++;
    if (G.i >= G.steps.length) {
      const share = right() / G.steps.length, n = share >= .9 ? 3 : share >= .6 ? 2 : share > 0 ? 1 : 0, key = G.id === 'all' ? G.l + '-all:' + G.type : G.id + ':' + G.type;
      G.over = true; G.stars = n; award(FINISH); change(g => { g.stars[key] = Math.max(n, g.stars[key] || 0); });
    }
    paint(true); const h = $('g-ask').querySelector('h2'); h.focus({ preventScroll: true });
    const top = $('g-stage').getBoundingClientRect().top; if (top < 0) $('g-stage').scrollIntoView({ block: 'start' });
  }

  /* ---------- drawing a game ---------- */
  const coinsWon = n => L(`+${n} coins`, `+${n} நாணயங்கள்`);
  function verdict() {
    const s = G.said, last = G.i === G.steps.length - 1;
    if (!s) return '';
    return `<div class="say ${s.ok ? 'yes' : 'no'}"><p role="status"><b>${s.text}</b> ${s.coins ? `<span class="won">${coinIcon}${coinsWon(s.coins)}</span>` : ''}${s.bonus ? ` <span class="won">${L('3 in a row', 'தொடர்ந்து 3 சரி')} ${coinsWon(s.bonus)}</span>` : ''}${s.more ? `<span class="fact">${s.more}</span>` : ''}</p>
      <button class="btn" id="g-next" data-act="g-next">${last ? L('Finish', 'முடி') : L('Next', 'அடுத்து')}${icon('arrow')}</button></div>`;
  }
  const ASK = {
    mcq: s => `<div class="opts">${s.opts.map((o, i) => `<button class="opt c${i}${G.said ? (o.ok ? ' ok' : G.said.pick === i ? ' bad' : ' dim') : ''}" data-act="g-pick" data-i="${i}"${G.said ? ' disabled' : ''}><span>${esc(S(o.s))}</span>${G.said && (o.ok || G.said.pick === i) ? icon(o.ok ? 'check' : 'x') : ''}</button>`).join('')}</div>`,
    tf: s => `<div class="opts">${[true, false].map((v, i) => `<button class="opt c${i ? 2 : 3}${G.said ? (v === s.ok ? ' ok' : G.said.pick === v ? ' bad' : ' dim') : ''}" data-act="g-tf" data-v="${v}"${G.said ? ' disabled' : ''}><span>${v ? L('True', 'சரி') : L('False', 'தவறு')}</span>${G.said && (v === s.ok || G.said.pick === v) ? icon(v === s.ok ? 'check' : 'x') : ''}</button>`).join('')}</div>`,
    fill: s => (G.said ? '' : `<form class="fill" data-form="g-fill"><label class="sr" for="g-in">${L('Your answer', 'உங்கள் விடை')}</label><input id="g-in" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="40" placeholder="${L('Type the missing word or number', 'விடுபட்ட சொல் / எண்ணை எழுதுக')}"><button class="btn">${L('Check', 'சரிபார்')}</button></form>`),
    match(s) {
      const cell = (k, side) => { const n = s.done.indexOf(k); return `<button class="opt pair${n >= 0 ? ' c' + n : ''}${side === 0 && s.sel === k ? ' sel' : ''}" data-act="g-pair" data-side="${side}" data-k="${k}"${n >= 0 ? ' disabled' : ''}${side ? '' : ` aria-pressed="${s.sel === k}"`}><span>${esc(S(s.pairs[k][side]))}</span>${n >= 0 ? `<b class="pn">${n + 1}</b>` : ''}</button>`; };
      return `<div class="pairs"><div>${s.left.map(k => cell(k, 0)).join('')}</div><div>${s.right.map(k => cell(k, 1)).join('')}</div></div>`;
    }
  };
  const HOW = { mcq: 'Choose the right answer|சரியான விடையைத் தேர்ந்தெடுக்கவும்', tf: 'True or false?|சரியா தவறா?', fill: 'Fill in the blank|கோடிட்ட இடத்தை நிரப்புக', match: 'Tap one on the left, then its partner on the right|இடப்பக்கம் ஒன்றைத் தொட்டு, வலப்பக்கம் அதன் இணையைத் தொடவும்' };
  function question() {
    const s = G.steps[G.i], n = G.steps.length;
    const head = s.t === 'match' ? L('Match the pairs', 'பொருத்துக') : esc(S(s.q)).replace('___', G.said ? `<mark>${esc(S(s.a ? s.a[0] : ''))}</mark>` : '<i class="gap"><span class="sr">' + L('blank', 'கோடிட்ட இடம்') + '</span></i>');
    return `<p class="ask-n">${L(`${G.i + 1} of ${n}`, `${n}-இல் ${G.i + 1}`)}<span>${S(HOW[s.t])}</span></p><h2 tabindex="-1">${head}</h2>${ASK[s.t](s)}${verdict()}`;
  }
  function ending() {
    const n = G.steps.length, r = right();
    return `<div class="end">${starRow(G.stars)}<h2 tabindex="-1">${G.stars === 3 ? L('Top marks!', 'அருமை!') : G.stars ? L('You reached school!', 'பள்ளியை அடைந்துவிட்டீர்கள்!') : L('Good try. Go again?', 'நல்ல முயற்சி. மீண்டும் முயல்வோமா?')}</h2>
      <p>${L(`${r} of ${n} right`, `${n}-இல் ${r} சரி`)}</p><p class="won big">${coinIcon}${coinsWon(G.coins)}</p>
      ${App.user ? '' : `<p class="keep">${L('Log in to keep your coins.', 'நாணயங்களைச் சேமிக்க உள்நுழைக.')} <button class="linkbtn" data-act="g-login">${L('Log in', 'உள்நுழைக')}</button></p>`}
      <div class="acts"><button class="btn" data-act="g-start" data-id="${G.id}">${L('Play again', 'மீண்டும் விளையாடு')}</button><a class="btn line" href="#games-character">${L('Design my character', 'என் கதாபாத்திரம்')}</a><a class="btn line" href="#games">${L('More games', 'மேலும் விளையாட்டுகள்')}</a></div></div>`;
  }
  // Percent along the road: the next coin after each answer, the school door at the end.
  function spot() {
    const s = document.querySelector('.play .school'), box = $('g-stage');
    if (!G.over) return at(G.i + (G.said ? 1 : 0), G.steps.length);
    if (!s) return 86;
    const a = s.getBoundingClientRect(), b = box.getBoundingClientRect(); return ((a.left + a.width / 2 - b.left) / b.width) * 100;
  }
  const dropped = () => G.steps.map((_, k) => `<span class="drop${G.got[k] === undefined ? '' : G.got[k] ? ' got' : ' lost'}" style="left:${at(k + 1, G.steps.length)}%">${coinIcon}</span>`).join('');
  let stop;
  function paint(moved) {
    if (!$('g-ask')) return;
    $('g-ask').innerHTML = G.over ? ending() : question(); $('g-drops').innerHTML = dropped(); $('g-purse').textContent = game().coins;
    const w = $('g-walker'), to = spot().toFixed(2) + '%';
    if (moved && w.style.left !== to) { w.classList.add('walk'); clearTimeout(stop); stop = setTimeout(() => w.classList.remove('walk'), 900); }
    w.style.left = to; w.classList.toggle('cheer', !!(G.over || (G.said && G.said.ok)));
  }
  const playing = () => `<div class="wrap play"><header class="play-h"><a class="btn line sm" href="#games">${L('Leave', 'வெளியேறு')}</a><h1 tabindex="-1">${packName(G.id)}<small>${typeName(G.type)}</small></h1>${purse(game().coins)}</header>
      <div class="stage" id="g-stage">${scene}${school}<div id="g-drops">${dropped()}</div><div class="walker" id="g-walker" style="left:${spot().toFixed(2)}%">${Char.svg(wear())}</div></div>
      <section class="ask" id="g-ask">${G.over ? ending() : question()}</section></div>`;

  /* ---------- the list of games ---------- */
  function hub() {
    const g = game(), l = levelNow(), best = id => g.stars[(id === 'all' ? l + '-all' : id) + ':' + type] || 0;
    const card = id => { const n = length(id, type, l), name = packName(id); return `<li><button class="gcard${id === 'all' ? ' any' : ''}" data-act="g-start" data-id="${id}"><b>${name}</b><small>${type === 'match' ? L(`${n * 4} pairs`, `${n * 4} இணைகள்`) : type === 'mix' ? L(`${n} rounds`, `${n} சுற்றுகள்`) : L(`${n} questions`, `${n} வினாக்கள்`)}</small>${starRow(best(id))}<span class="gplay">${L('Play', 'விளையாடு')}${icon('play')}</span></button></li>`; };
    return `<div class="wrap games"><section class="stage hero-g">${scene}${school}<div class="hero-t"><h1 tabindex="-1">${L('Game corner', 'விளையாட்டு மூலை')}</h1><p>${L('Answer, walk to school and collect coins. Spend them on your character.', 'விடையளித்து பள்ளிக்கு நடந்து நாணயங்களைச் சேகரியுங்கள். உங்கள் கதாபாத்திரத்தை அலங்கரியுங்கள்.')}</p><div class="acts">${purse(g.coins)}<a class="btn" href="#games-character">${icon('shirt')}${L('My character', 'என் கதாபாத்திரம்')}</a></div></div><div class="walker">${Char.svg(wear())}</div></section>
      <section><h2>${L('1. Your class', '1. உங்கள் வகுப்பு')}</h2><div class="segs">${QB.LEVELS.map(([id, n]) => `<button class="seg" data-act="g-level" data-id="${id}" aria-pressed="${id === l}">${S(n)}</button>`).join('')}</div></section>
      <section><h2>${L('2. How to play', '2. விளையாடும் முறை')}</h2><div class="segs">${TYPES.map(([id, n, i]) => `<button class="seg" data-act="g-type" data-id="${id}" aria-pressed="${id === type}">${icon(i)}${S(n)}</button>`).join('')}</div></section>
      <section><h2>${L('3. Pick a subject to start', '3. பாடத்தைத் தேர்ந்தெடுத்துத் தொடங்குங்கள்')}</h2><ul class="gcards">${['all', ...packsAt(l).map(p => p.id)].map(card).join('')}</ul></section>
      <p class="hint">${L(`${PER} coins for each right answer, ${PAIR} for each pair, ${STREAK} extra for 3 right in a row, ${FINISH} for reaching school.`, `சரியான விடைக்கு ${PER}, ஒவ்வொரு இணைக்கும் ${PAIR}, தொடர்ந்து 3 சரியானால் கூடுதல் ${STREAK}, பள்ளியை அடைந்தால் ${FINISH} நாணயங்கள்.`)}</p></div>`;
  }

  /* ---------- the character designer ---------- */
  let slot = 'outfit', trying = null;
  const price = p => (p[3] === 'plus' ? '<span class="tagp">Plus</span>' : `<span class="cost">${coinIcon}${p[3]}</span>`);
  function offer(g) {
    if (!trying) return `<p class="offer">${L('Tap a design to try it on.', 'முயற்சிக்க ஒரு வடிவமைப்பைத் தொடவும்.')}</p>`;
    const p = Char.item(slot, trying), name = L(p[1], p[2]), short = p[3] - g.coins;
    if (p[3] === 'plus') return `<div class="offer" role="status"><p><b>${name}</b> ${L('comes with Padasalai Plus.', 'பாடசாலை பிளஸில் கிடைக்கும்.')}</p><a class="btn" href="#plus">${L('See Plus, from ₹50', 'பிளஸைக் காண்க, ₹50 முதல்')}</a></div>`;
    if (short > 0) return `<div class="offer" role="status"><p><b>${name}</b> ${L(`costs ${p[3]} coins. You need ${short} more.`, `விலை ${p[3]} நாணயங்கள். இன்னும் ${short} தேவை.`)}</p><a class="btn" href="#games">${L('Play to earn', 'விளையாடிச் சேர்')}</a></div>`;
    return `<div class="offer" role="status"><p><b>${name}</b></p><button class="btn" data-act="g-buy">${coinIcon}${L(`Buy for ${p[3]} and wear`, `${p[3]}-க்கு வாங்கி அணி`)}</button></div>`;
  }
  function designer() {
    const g = game(), w = wear(), show = trying ? { ...w, [slot]: trying } : w;
    const dots = (list, key, label) => `<div class="swatches" role="group" aria-label="${label}"><p>${label}</p>${list.map((c, i) => `<button class="swatch" data-act="g-tint" data-key="${key}" data-i="${i}" aria-pressed="${w[key] === i}" aria-label="${label} ${i + 1}" style="background:${c}"></button>`).join('')}</div>`;
    return `<div class="wrap games"><header class="play-h"><a class="btn line sm" href="#games">${L('Games', 'விளையாட்டுகள்')}</a><h1 tabindex="-1">${L('My character', 'என் கதாபாத்திரம்')}</h1>${purse(g.coins)}</header>
      <div class="design"><div class="look"><div class="stage mirror">${scene}<div class="walker">${Char.svg(show)}</div></div>${offer(g)}</div>
      <div class="closet"><div class="segs">${Char.SLOTS.map(([id, en, ta]) => `<button class="seg" data-act="g-slot" data-id="${id}" aria-pressed="${id === slot}">${L(en, ta)}</button>`).join('')}</div>
        ${slot === 'hair' ? dots(Char.HAIR, 'tint', L('Hair colour', 'முடி நிறம்')) : slot === 'outfit' ? dots(Char.SKIN, 'skin', L('Skin tone', 'தோல் நிறம்')) : ''}
        <ul class="items">${Char.PARTS[slot].map(p => { const own = has(slot, p[0]), on = !trying && w[slot] === p[0]; return `<li><button class="item${on ? ' on' : ''}${trying === p[0] ? ' try' : ''}" data-act="g-wear" data-id="${p[0]}" aria-pressed="${on}">${Char.svg({ ...w, [slot]: p[0] }, slot)}<b>${L(p[1], p[2])}</b>${on ? `<small>${L('Wearing', 'அணிந்துள்ளது')}</small>` : own ? `<small>${L('Yours', 'உங்களுடையது')}</small>` : price(p)}</button></li>`; }).join('')}</ul></div></div></div>`;
  }

  V.games = arg => (arg === 'play' && G ? playing() : arg === 'character' ? designer() : hub());

  /* ---------- presses ---------- */
  const again = (act, id) => { App.redraw(); const b = document.querySelector(`[data-act="${act}"][data-id="${id}"]`); if (b) b.focus({ preventScroll: true }); };
  const ACTS = {
    'g-level'(b) { level = b.dataset.id; again('g-level', level); }, 'g-type'(b) { type = b.dataset.id; again('g-type', type); },
    'g-login'() { App.next = 'games'; App.go('login-student'); },
    'g-start'(b) { start(b.dataset.id); }, 'g-next'() { if (G.said) next(); },
    'g-pick'(b) { if (G.said) return; const s = G.steps[G.i], pick = +b.dataset.i, ok = s.opts[pick].ok; settle(ok, { pick, coins: ok ? award(PER) : 0, text: ok ? L('Right!', 'சரி!') : L('Not this one.', 'இது இல்லை.'), more: ok ? '' : L('Answer: ', 'விடை: ') + esc(S(s.opts.find(o => o.ok).s)) }); },
    'g-tf'(b) { if (G.said) return; const s = G.steps[G.i], pick = b.dataset.v === 'true', ok = pick === s.ok; settle(ok, { pick, coins: ok ? award(PER) : 0, text: ok ? L('Right!', 'சரி!') : L('Not this one.', 'இது இல்லை.'), more: s.fact ? esc(S(s.fact)) : ok ? '' : L('The statement is true.', 'இக்கூற்று சரியானது.') }); },
    'g-pair'(b) {
      const s = G.steps[G.i], k = +b.dataset.k; if (G.said || s.done.includes(k)) return;
      if (b.dataset.side === '0') { s.sel = k; paint(); return document.querySelector(`[data-side="0"][data-k="${k}"]`).focus({ preventScroll: true }); }
      if (s.sel === null) return App.toast(L('Tap one on the left first', 'முதலில் இடப்பக்கம் ஒன்றைத் தொடவும்'));
      if (s.sel !== k) { if (!s.missed.includes(s.sel)) s.missed.push(s.sel); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return App.toast(L('Not a pair. Try another.', 'இணை அல்ல. வேறொன்றை முயலவும்.')); }
      s.done.push(k); s.sel = null; s.won = (s.won || 0) + (s.missed.includes(k) ? 0 : award(PAIR));
      if (s.done.length < 4) { paint(); return document.querySelector('[data-side="0"]:not(:disabled)').focus({ preventScroll: true }); }
      const m = s.missed.length; settle(!m, { coins: s.won, text: m ? L(`All matched, ${m} missed at first.`, `அனைத்தும் பொருந்தின, ${m} முதலில் தவறியது.`) : L('All matched first time!', 'முதல் முயற்சியிலேயே அனைத்தும் சரி!') });
    },
    'g-slot'(b) { slot = b.dataset.id; trying = null; again('g-slot', slot); },
    'g-wear'(b) { const id = b.dataset.id; if (has(slot, id)) { trying = null; change(g => { g.wear[slot] = id; }); } else trying = id; again('g-wear', id); },
    'g-tint'(b) { const { key, i } = b.dataset; change(g => { g.wear[key] = +i; }); App.redraw(); document.querySelector(`[data-key="${key}"][data-i="${i}"]`).focus({ preventScroll: true }); },
    'g-buy'() {
      const id = trying, p = id && Char.item(slot, id); if (!p || !(p[3] > 0) || game().coins < p[3] || has(slot, id)) return;
      change(g => { g.coins -= p[3]; g.owned.push(slot + ':' + id); g.wear[slot] = id; }); trying = null; again('g-wear', id); App.toast(L(`${p[1]} is yours`, `${p[2]} உங்களுடையது`));
    }
  };
  const FORMS = {
    'g-fill'() {
      const s = G.steps[G.i], v = $('g-in').value; if (G.said) return; if (!v.trim()) return $('g-in').focus();
      const ok = fits(s, v); settle(ok, { coins: ok ? award(PER) : 0, text: ok ? L('Right!', 'சரி!') : L('Not quite.', 'சரியில்லை.'), more: ok ? '' : `${L('You wrote', 'நீங்கள் எழுதியது')}: ${esc(v.trim())}. ${L('Answer', 'விடை')}: ${esc(S(s.a[0]))}` });
    }
  };
  window.Game = { ACTS, FORMS, adopt, reset() { G = null; level = null; trying = null; guest = fresh(); }, wear, purse, scene, school, fits, coins: () => game().coins, get now() { return G; } };
})();
