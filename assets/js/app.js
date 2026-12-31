/* Router, header, footer and every event handler.
   Addresses: #papers-10, #login-teacher, #student-planner and so on. */
(function () {
  const { L, T, esc, icon } = UI, $ = id => document.getElementById(id);
  const App = (window.App = { user: Auth.current(), cls: '11', next: null });
  try { App.cls = localStorage.getItem('padasalai.cls') || (App.user && App.user.cls) || '11'; } catch (e) {}
  if (!PD.cls(App.cls)) App.cls = '11';

  const TITLES = {
    home: ['Padasalai.Net', 'பாடசாலை.நெட்'], textbooks: ['Textbooks', 'பாடநூல்கள்'], materials: ['Study materials', 'கற்றல் வளங்கள்'], papers: ['Question papers', 'வினாத்தாள்கள்'],
    competitive: ['Competitive exams', 'போட்டித் தேர்வுகள்'], teachers: ['Teachers', 'ஆசிரியர்கள்'], contact: ['Contact', 'தொடர்பு'], login: ['Log in', 'உள்நுழைக'], register: ['Create account', 'கணக்கை உருவாக்கு'],
    games: ['Game corner', 'விளையாட்டு மூலை'], plus: ['Padasalai Plus', 'பாடசாலை பிளஸ்'],
    admin: ['Owner page', 'உரிமையாளர் பக்கம்'], privacy: ['Your information', 'உங்கள் தகவல்'],
    reset: ['Reset password', 'கடவுச்சொல் மீட்டமை'], student: ['Student dashboard', 'மாணவர் பலகை'], teacher: ['Teacher dashboard', 'ஆசிரியர் பலகை']
  };
  App.TITLES = TITLES;
  const NAV = ['textbooks', 'materials', 'papers', 'competitive', 'games', 'teachers'];
  const forMe = k => k !== 'teachers' || !App.user || App.user.role !== 'student'; // teacher pages stay out of a student login
  const ROLES = ['student', 'teacher'], AUTH = ['login', 'register', 'reset'];
  const parse = () => { const h = location.hash.slice(1), i = h.indexOf('-'); return i < 0 ? [h || 'home', ''] : [h.slice(0, i), h.slice(i + 1)]; };
  const go = h => { if (location.hash === '#' + h) render(true); else location.hash = h; };
  let menu = false;

  function resolve() {
    let [page, arg] = parse();
    if (!TITLES[page]) return ['home', ''];
    if (['textbooks', 'materials', 'papers'].includes(page)) {
      if (PD.cls(arg)) { App.cls = arg; try { localStorage.setItem('padasalai.cls', arg); } catch (e) {} }
      return [page, App.cls];
    }
    if (page === 'teachers' && !forMe(page)) { history.replaceState(null, '', '#student'); return ['student', '']; }
    if (page === 'admin' && !(App.user && App.user.admin)) {
      if (App.user) { history.replaceState(null, '', '#' + App.user.role); return [App.user.role, '']; }
      App.next = 'admin'; history.replaceState(null, '', '#login-teacher'); return ['login', 'teacher'];
    }
    if (page === 'games') return [page, (arg === 'play' && Game.now) || arg === 'character' ? arg : ''];
    if (page === 'plus') {
      if (!Pay.plan(arg)) return [page, ''];
      if (!App.user) { App.next = page + '-' + arg; history.replaceState(null, '', '#login-student'); return ['login', 'student']; }
      return [page, arg];
    }
    if (AUTH.includes(page)) {
      if (App.user) { const r = App.user.role; history.replaceState(null, '', '#' + r); return [r, '']; }
      return [page, ROLES.includes(arg) ? arg : 'student'];
    }
    if (ROLES.includes(page)) {
      if (!App.user) { App.next = page + (arg ? '-' + arg : ''); history.replaceState(null, '', '#login-' + page); return ['login', page]; }
      if (App.user.role !== page) { history.replaceState(null, '', '#' + App.user.role); return [App.user.role, '']; }
      return [page, Views.portalHas(page, arg) ? arg : ''];
    }
    return [page, ''];
  }

  // Everyone who is logged in gets the app frame, on library pages too. The home page stays public.
  const inApp = page => !!App.user && page !== 'home';
  function frame(page, arg) {
    const on = inApp(page), now = (ROLES.includes(page) && arg) || arg === 'character' ? page + '-' + arg : page;
    document.body.classList.toggle('app', on);
    if (on) document.body.dataset.role = App.user.role; else delete document.body.dataset.role;
    $('side').hidden = $('bnav').hidden = !on;
    $('side').innerHTML = on ? Shell.side(now) : ''; $('bnav').innerHTML = on ? Shell.bottom(now) : '';
    App.now = now;
  }
  function header(page) {
    const u = App.user;
    const links = NAV.filter(forMe).map(k => `<a href="#${k}"${k === page ? ' aria-current="page"' : ''}>${T(TITLES[k])}</a>`).join('');
    const account = u ? `<a class="btn sm" href="#${u.role}">${esc(u.name.split(' ')[0])}</a><button class="btn line sm out" data-act="logout">${L('Log out', 'வெளியேறு')}</button>` : `<a class="btn sm" href="#login-${page === 'teachers' ? 'teacher' : 'student'}">${L('Log in', 'உள்நுழைக')}</a>`;
    if (AUTH.includes(page)) {
      $('header').innerHTML = `<div class="wrap bar"><a class="brand" href="#home" aria-label="Padasalai.Net"><img src="assets/img/logo.png" alt="" width="44" height="44"><span><b>PADASALAI</b><small>.NET · பாடசாலை</small></span></a>
      <div class="bar-r">${Views.clock()}<button class="btn line sm" data-act="lang" lang="${UI.lang === 'ta' ? 'en' : 'ta'}">${UI.lang === 'ta' ? 'EN' : 'தமிழ்'}</button><a class="btn line sm lib" href="#home">${L('Free library', 'இலவச நூலகம்')}</a></div></div>`;
      return tick();
    }
    if (inApp(page)) { $('header').innerHTML = Shell.top(); return; }
    $('header').innerHTML = `<div class="wrap bar"><a class="brand" href="#home" aria-label="Padasalai.Net"><img src="assets/img/logo.png" alt="" width="44" height="44"><span><b>PADASALAI</b><small>.NET · பாடசாலை</small></span></a>
      <nav class="nav" aria-label="${L('Main', 'முதன்மை')}">${links}</nav>
      <div class="bar-r">${Shell.themeBtn('iconbtn wide-only')}<button class="btn line sm" data-act="lang" lang="${UI.lang === 'ta' ? 'en' : 'ta'}">${UI.lang === 'ta' ? 'EN' : 'தமிழ்'}</button>${account}<button class="iconbtn burger" data-act="menu" aria-expanded="${menu}" aria-controls="drawer" aria-label="${L('Menu', 'பட்டி')}">${icon(menu ? 'x' : 'menu')}</button></div></div>
      <nav class="drawer" id="drawer"${menu ? '' : ' hidden'}>${links}<a href="#contact">${T(TITLES.contact)}</a><button data-act="theme">${UI.dark ? L('Light colours', 'வெளிர் நிறம்') : L('Dark colours', 'அடர் நிறம்')}</button>${u ? `<button data-act="logout">${L('Log out', 'வெளியேறு')}</button>` : ''}</nav>`;
  }
  function footer() {
    $('footer').innerHTML = `<div class="wrap foot"><div><b class="foot-b">PADASALAI.NET</b><p>${L('Free study materials, question papers and answer keys for Classes 1 to 12.', '1–12 வகுப்புகளுக்கான இலவசக் கற்றல் வளங்கள், வினாத்தாள்கள், விடைக்குறிப்புகள்.')}</p></div>
      <nav aria-label="${L('Footer', 'அடிப்பகுதி')}">${[...NAV.filter(forMe), 'plus', 'privacy', 'contact'].map(k => `<a href="#${k}">${T(TITLES[k])}</a>`).join('')}</nav>
      <nav aria-label="${L('Log in', 'உள்நுழைக')}">${App.user ? `<a href="#${App.user.role}">${T(TITLES[App.user.role])}</a>` : `<a href="#login-student">${L('Student login', 'மாணவர் உள்நுழைவு')}</a><a href="#login-teacher">${L('Teacher login', 'ஆசிரியர் உள்நுழைவு')}</a>`}</nav>
      <nav aria-label="${L('Follow', 'பின்தொடர்க')}">${[['Telegram', 'https://t.me/Padasalai_official'], ['WhatsApp', 'https://whatsapp.com/channel/0029VaAqUqk9Bb672tBn033m'], ['YouTube', 'https://www.youtube.com/@Padasalai-net'], ['Facebook', 'https://www.facebook.com/padasalai.net'], ['Instagram', 'https://www.instagram.com/padasalainet/'], ['X', 'https://x.com/PadasalaiNet']].map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join('')}</nav></div>
      <p class="wrap legal">© 2026 Padasalai.Net. ${L('For educational use.', 'கல்விப் பயன்பாட்டிற்கு.')}</p>`;
  }

  // Keep what someone has typed when only the language or the role tab changes.
  const typed = () => Object.fromEntries([...document.querySelectorAll('#main input[id], #main textarea[id], #main select[id]')].map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value]));
  const restore = v => { for (const [id, x] of Object.entries(v)) { const e = $(id); if (e) { if (e.type === 'checkbox') e.checked = x; else e.value = x; } } syncStream(); if ($('l-items')) $('l-items').innerHTML = Views.listItems($('l-cls').value); };
  const syncStream = () => { const c = $('f-cls'), s = $('stream-row'); if (c && s) s.hidden = !PD.isHS(c.value); };

  let lastPage = null;
  function render(moved) {
    const keep = typed(), [page, arg] = resolve();
    if (!AUTH.includes(page)) App.next = null;
    document.documentElement.lang = UI.lang;
    document.title = page === 'home' ? L('Padasalai.Net: study materials and question papers, Classes 1–12', 'பாடசாலை.நெட்: கற்றல் வளங்கள், வினாத்தாள்கள்') : `${T(TITLES[page])} · Padasalai.Net`;
    document.body.dataset.page = page; document.body.classList.toggle('is-auth', AUTH.includes(page));
    frame(page, arg); header(page); footer();
    $('main').innerHTML = Views[page](arg); Pay.after(); if (moved) Admin.after(page);
    if ($('rules')) checkRules();
    if (!moved || (AUTH.includes(page) && AUTH.includes(lastPage))) restore(keep);
    if ($('rules')) checkRules();
    tick();
    for (const t of document.querySelectorAll('.tabs [aria-current]')) { const w = t.parentElement; w.scrollLeft = t.offsetLeft - w.offsetLeft - 40; }
    if (moved) { const same = lastPage === page && !ROLES.includes(page) && !['games', 'plus'].includes(page); if (!same) scrollTo(0, 0); const h = $('main').querySelector('h1'); if (h && lastPage) h.focus({ preventScroll: true }); }
    lastPage = page;
    if (moved && App.focus) { const f = $(App.focus); App.focus = null; if (f) f.focus(); }
    if (ROLES.includes(page)) App.planDate = null;
  }

  function checkRules() {
    const p = $('f-pass').value, r = Views.rules(p, $('f-again').value, $('f-login').value);
    $('rules').innerHTML = Views.rulesHtml(r); $('strength').dataset.n = p ? Math.min(4, r.slice(0, 3).filter(x => x[2]).length + (p.length >= 12 ? 1 : 0)) : 0;
  }
  // Clock, greeting and rotating line on the login pages.
  let beat = 0;
  function tick() {
    if (!$('ck-t')) return;
    const d = new Date(), s = d.getSeconds(), m = d.getMinutes() + s / 60, turn = (id, a) => $(id).setAttribute('transform', `rotate(${a} 50 50)`);
    turn('ck-h', (d.getHours() % 12) * 30 + m / 2); turn('ck-m', m * 6); turn('ck-s', s * 6);
    $('ck-t').textContent = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
    if ($('au-greet')) { $('au-greet').textContent = Views.greeting(); $('au-date').textContent = Views.today(); }
  }
  setInterval(() => {
    tick(); if (calm || ++beat % 5) return;
    const t = [...document.querySelectorAll('.hi-tag span')], i = t.findIndex(x => x.classList.contains('on')); if (t.length) { t[i].classList.remove('on'); t[(i + 1) % t.length].classList.add('on'); }
  }, 1000);

  let toastT;
  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }
  function fail(msg, focusId) {
    document.querySelectorAll('#main .fmsg').forEach(x => { x.textContent = ''; }); const f = focusId && $(focusId), own = f && $(focusId + '-m'), e = own || $('err');
    $('err').hidden = true; e.innerHTML = msg; e.hidden = false; document.querySelectorAll('#main [aria-invalid]').forEach(x => x.removeAttribute('aria-invalid')); if (f) { f.setAttribute('aria-invalid', 'true'); f.focus(); } }
  Object.assign(App, { go, toast, fail, redraw: () => redraw() });
  const redraw = () => { const y = scrollY; render(false); scrollTo(0, y); };
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const enter = async u => { const g = document.querySelector('.go'); if (g) { g.classList.add('done'); await new Promise(r => setTimeout(r, calm ? 0 : 450)); } App.user = u; Game.adopt(); if (u.cls) App.cls = u.cls; const n = App.next; App.next = null; const at = n && n.split('-')[0]; go(n && (at === u.role || !ROLES.includes(at)) ? n : u.role); };
  let leaving = false; // pressed log out while something could not be sent yet
  async function logout() {
    closeAll(); const r = await Auth.signOut(leaving);
    if (!r.ok && r.code === 'unsaved') { leaving = true; setTimeout(() => { leaving = false; }, 8000); return toast(L('No internet, so your last changes are not saved. Press log out again to leave anyway.', 'இணையம் இல்லை, கடைசி மாற்றங்கள் சேமிக்கப்படவில்லை. வெளியேற மீண்டும் அழுத்தவும்.')); }
    leaving = false; Admin.reset(); App.user = null; App.next = null; Game.reset(); toast(L('You are logged out', 'வெளியேறிவிட்டீர்கள்')); go('home'); }
  // Why the server said no, in words.
  const trouble = App.trouble = c => ({
    offline: L('No internet connection. Check it and try again.', 'இணைய இணைப்பு இல்லை. சரிபார்த்து மீண்டும் முயலவும்.'), slow: L('Too many tries. Wait a few minutes, or reset your password.', 'பல முறை முயன்றுவிட்டீர்கள். சில நிமிடங்கள் காத்திருக்கவும், அல்லது கடவுச்சொல்லை மீட்டமைக்கவும்.'),
    disabled: L('This account has been switched off. Write to padasalai.net@gmail.com.', 'இக்கணக்கு நிறுத்தப்பட்டுள்ளது. padasalai.net@gmail.com-க்கு எழுதவும்.'), weak: L('Choose a longer password.', 'நீளமான கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்.'),
    relogin: L('For safety, log out, log in again and then delete the account within 4 minutes.', 'பாதுகாப்பிற்காக வெளியேறி, மீண்டும் உள்நுழைந்து 4 நிமிடங்களுக்குள் நீக்கவும்.'), denied: L('The server did not allow that.', 'சேவையகம் இதை அனுமதிக்கவில்லை.'), done: L('Already done.', 'ஏற்கனவே முடிந்தது.'),
    unfinished: L('This account was not finished. Create it again with the same email and password.', 'இக்கணக்கு முழுமையாகவில்லை. அதே மின்னஞ்சல், கடவுச்சொல்லுடன் மீண்டும் உருவாக்கவும்.')
  }[c] || L('Something went wrong on our side. Try again in a while.', 'எங்கள் பக்கம் ஏதோ தவறு. சிறிது நேரம் கழித்து முயலவும்.'));
  const BAD_ID = () => !Auth.DEVICE_ONLY ? L('Enter your email address.', 'மின்னஞ்சல் முகவரியை உள்ளிடவும்.') : L('Enter an email address or a 10-digit mobile number.', 'மின்னஞ்சல் அல்லது 10 இலக்கக் கைபேசி எண்ணை உள்ளிடவும்.');

  function readProfile(role) {
    return role === 'student' ? { cls: $('f-cls').value, medium: $('f-medium').value, stream: PD.isHS($('f-cls').value) ? $('f-stream').value : null }
      : { classes: [...document.querySelectorAll('#f-classes input:checked')].map(x => x.value), subject: $('f-subject').value.trim() };
  }

  const FORMS = {
    search() { const q = $('q'); $('results').innerHTML = Views.results(q.value); q.focus(); },
    async login(f) {
      const role = f.dataset.role, login = $('f-login').value, password = $('f-pass').value;
      if (!Auth.normalise(login)) return fail(BAD_ID(), 'f-login');
      if (!password) return fail(L('Enter your password.', 'கடவுச்சொல்லை உள்ளிடவும்.'), 'f-pass');
      const r = await Auth.signIn({ login, password, role, remember: $('f-stay').checked });
      if (r.ok) return enter(r.user);
      if (r.code === 'wrong-role') return fail(r.role === 'teacher' ? L('This is a teacher account. <a href="#login-teacher">Switch to teacher login</a>', 'இது ஆசிரியர் கணக்கு. <a href="#login-teacher">ஆசிரியர் உள்நுழைவுக்கு மாறு</a>') : L('This is a student account. <a href="#login-student">Switch to student login</a>', 'இது மாணவர் கணக்கு. <a href="#login-student">மாணவர் உள்நுழைவுக்கு மாறு</a>'));
      if (r.code !== 'bad-credentials') return fail(trouble(r.code));
      fail(L('That login or password isn’t right. Check both and try again.', 'உள்நுழைவு விவரம் அல்லது கடவுச்சொல் சரியில்லை. சரிபார்த்து மீண்டும் முயலவும்.'), 'f-pass');
    },
    async register(f) {
      const role = f.dataset.role, login = $('f-login').value, password = $('f-pass').value, name = $('f-name').value.trim(), p = readProfile(role);
      if (!name) return fail(L('Enter your name.', 'பெயரை உள்ளிடவும்.'), 'f-name');
      if (!Auth.normalise(login)) return fail(BAD_ID(), 'f-login');
      if (role === 'teacher' && !p.classes.length) return fail(L('Choose at least one class you teach.', 'கற்பிக்கும் ஒரு வகுப்பையாவது தேர்ந்தெடுக்கவும்.'), 'fc-12');
      const miss = Views.rules(password, $('f-again').value, login).find(r => !r[2]);
      if (miss) return fail(L('Still needed: ', 'இன்னும் தேவை: ') + miss[1], miss[0] === 'same' ? 'f-again' : 'f-pass');
      const yes = $('f-consent'); if (yes && !yes.checked) return fail(L('Tick the box about your age or your parent’s agreement.', 'வயது / பெற்றோர் ஒப்புதல் பெட்டியைத் தேர்வு செய்யவும்.'), 'f-consent');
      const r = await Auth.register({ role, name, login, password, remember: $('f-stay').checked, ...p });
      if (r.ok) { await enter(r.user); if (r.sent) toast(L('Account created. Open the email we sent to confirm your address.', 'கணக்கு உருவானது. முகவரியை உறுதிசெய்ய நாங்கள் அனுப்பிய மின்னஞ்சலைத் திறக்கவும்.')); return; }
      if (!Auth.DEVICE_ONLY && r.code !== 'exists') return fail(trouble(r.code));
      fail(r.code === 'exists' ? L(`An account already uses that. <a href="#login-${role}">Log in instead</a>`, `இந்த விவரத்தில் கணக்கு உள்ளது. <a href="#login-${role}">உள்நுழைக</a>`) : L('This browser is blocking storage, so the account could not be saved.', 'உலாவி சேமிப்பைத் தடுப்பதால் கணக்கைச் சேமிக்க முடியவில்லை.'));
    },
    async reset() {
      if (!Auth.normalise($('f-login').value)) return fail(BAD_ID(), 'f-login');
      const r = await Auth.requestReset($('f-login').value);
      if (r.ok) return toast(L('If that email has an account, a reset link is on its way. Check spam too.', 'அந்த மின்னஞ்சலில் கணக்கு இருந்தால், மீட்டமைப்பு இணைப்பு வரும். ஸ்பேம் கோப்புறையையும் பார்க்கவும்.'));
      if (!Auth.DEVICE_ONLY) return fail(trouble(r.code));
      fail(L('Reset links aren’t switched on yet, so nothing was sent. Accounts in this preview live only in your browser: create a new one, or write to padasalai.net@gmail.com.', 'மீட்டமைப்பு இணைப்புகள் இன்னும் இயக்கப்படவில்லை, எதுவும் அனுப்பப்படவில்லை. புதிய கணக்கை உருவாக்கவும் அல்லது padasalai.net@gmail.com-க்கு எழுதவும்.'));
    },
    contact() { location.href = `mailto:padasalai.net@gmail.com?subject=${encodeURIComponent('Padasalai.Net: ' + $('ct-role').value)}&body=${encodeURIComponent($('ct-msg').value)}`; },
    plan() {
      const k = $('p-kind'), c = $('p-cls'), title = $('p-title').value.trim();
      if (!title) return;
      Store.change(App.user, d => d.plan.push({ id: Store.uid(), kind: k ? k.value : 'lesson', cls: c ? c.value : undefined, subject: $('p-subject').value.trim(), title, date: $('p-date').value }));
      $('p-title').value = ''; redraw(); $('p-title').focus(); toast(L('Added', 'சேர்க்கப்பட்டது'));
    },
    list() {
      const items = [...document.querySelectorAll('[name=li]:checked')].map(x => x.value), title = $('l-title').value.trim();
      if (!title || !items.length) return fail(L('Give the list a title and tick at least one link.', 'தலைப்பிட்டு ஒரு இணைப்பையாவது தேர்ந்தெடுக்கவும்.'));
      Store.change(App.user, d => d.lists.unshift({ id: Store.uid(), cls: $('l-cls').value, title, items }));
      $('l-title').value = ''; redraw(); toast(L('List saved', 'பட்டியல் சேமிக்கப்பட்டது'));
    },
    profile() {
      const name = $('f-name').value.trim(), p = readProfile(App.user.role), was = App.user;
      if (!name) return $('f-name').focus();
      if (was.role === 'teacher' && !p.classes.length) { toast(L('Choose at least one class you teach.', 'கற்பிக்கும் ஒரு வகுப்பையாவது தேர்ந்தெடுக்கவும்.')); return $('fc-12').focus(); }
      if (was.role === 'student' && (was.cls !== p.cls || was.stream !== p.stream)) Store.change(was, d => { d.subjects = null; });
      App.user = Auth.update({ name, ...p }); if (p.cls) App.cls = p.cls; render(true); toast(L('Details saved', 'விவரங்கள் சேமிக்கப்பட்டன'));
    },
    subjects() { const s = [...document.querySelectorAll('[name=sub]:checked')].map(x => x.value); Store.change(App.user, d => { d.subjects = s; }); toast(L('Subjects saved', 'பாடங்கள் சேமிக்கப்பட்டன')); }
  };

  // Little menus in the top bar.
  function closePops(back) { document.querySelectorAll('.pop:not([hidden])').forEach(p => { p.hidden = true; const b = document.querySelector(`[data-for="${p.id}"]`); b.setAttribute('aria-expanded', 'false'); if (back) b.focus(); }); }
  const closeAll = () => { closePops(); ['cmd', 'sheet'].forEach(d => $(d).open && $(d).close()); };
  function pick(step) {
    const l = [...$('cmd-list').querySelectorAll('[role=option]')]; if (!l.length) return;
    const i = l.findIndex(x => x.getAttribute('aria-selected') === 'true'), n = (i + step + l.length) % l.length;
    l[i].setAttribute('aria-selected', 'false'); l[n].setAttribute('aria-selected', 'true'); l[n].scrollIntoView({ block: 'nearest' }); $('cmd-q').setAttribute('aria-activedescendant', l[n].id);
  }
  const showFound = () => { $('cmd-list').innerHTML = Shell.found($('cmd-q').value); $('cmd-list').scrollTop = 0; if ($('co-0')) $('cmd-q').setAttribute('aria-activedescendant', 'co-0'); else $('cmd-q').removeAttribute('aria-activedescendant'); };

  const ACTS = {
    pop(b) { const p = $(b.dataset.for), open = p.hidden; closePops(); p.hidden = !open; b.setAttribute('aria-expanded', open); },
    find() { closeAll(); $('cmd').innerHTML = Shell.cmd(); $('cmd').showModal(); $('cmd-q').focus(); showFound(); },
    more() { $('sheet').innerHTML = Shell.sheet(App.now); $('sheet').showModal(); },
    close() { closeAll(); },
    theme() { UI.dark = !UI.dark; closeAll(); redraw(); },
    'plan-on'(b) { App.planDate = b.dataset.date; App.focus = 'p-title'; go(App.user.role + '-planner'); },
    menu() { menu = !menu; header(lastPage); document.querySelector('.burger').focus(); },
    lang() { UI.lang = UI.lang === 'ta' ? 'en' : 'ta'; redraw(); },
    logout, video() { $('video').innerHTML = `<iframe src="hook-video.html" title="${L('Padasalai in 17 seconds', 'பாடசாலை 17 வினாடிகளில்')}"></iframe>`; },
    peek(b) { const i = $(b.dataset.for), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); i.focus(); },
    async demo(b) { const r = await Auth.demo(b.dataset.role); if (r.ok) enter(r.user); else fail(L('This browser is blocking storage.', 'உலாவி சேமிப்பைத் தடுக்கிறது.')); },
    save(b) {
      if (!App.user) { toast(L('Log in to save links', 'இணைப்புகளைச் சேமிக்க உள்நுழைக')); return $('toast').insertAdjacentHTML('beforeend', `<a href="#login-student">${L('Log in', 'உள்நுழைக')}</a>`); }
      const id = b.dataset.id; let on;
      Store.change(App.user, d => { on = !d.saved.includes(id); d.saved = on ? [id, ...d.saved] : d.saved.filter(x => x !== id); });
      document.querySelectorAll(`.save[data-id="${id}"]`).forEach(x => x.setAttribute('aria-pressed', on)); toast(on ? L('Saved', 'சேமிக்கப்பட்டது') : L('Removed from saved', 'நீக்கப்பட்டது'));
    },
    done(b) { Store.change(App.user, d => { const p = d.plan.find(x => x.id === b.dataset.id); if (p) p.done = b.checked; }); redraw(); },
    'plan-del'(b) { undoable('plan', b.dataset.id); }, 'list-del'(b) { undoable('lists', b.dataset.id); },
    async 'list-copy'(b) {
      const l = Store.get(App.user).lists.find(x => x.id === b.dataset.id);
      try { await navigator.clipboard.writeText(Views.listText(l)); toast(L('Copied. Paste it to your class group.', 'நகலெடுக்கப்பட்டது. வகுப்புக் குழுவில் ஒட்டவும்.')); } catch (e) { toast(L('Copy was blocked. Use WhatsApp instead.', 'நகலெடுக்க முடியவில்லை. WhatsApp பயன்படுத்தவும்.')); }
    },
    async delete(b) {
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = L('Press again to delete everything', 'அனைத்தையும் நீக்க மீண்டும் அழுத்தவும்'); setTimeout(() => { if (b.isConnected) { b.dataset.armed = ''; b.textContent = L('Delete account', 'கணக்கை நீக்கு'); } }, 5000); return; }
      b.disabled = true; const r = await Auth.remove(); if (!r.ok) { b.disabled = false; return toast(trouble(r.code)); }
      App.user = null; Game.reset(); Admin.reset(); toast(L('Account deleted', 'கணக்கு நீக்கப்பட்டது')); go('home');
    },
    async recheck() { await Cloud.pull(); redraw(); toast(App.user && App.user.status === 'ok' ? L('You are approved', 'நீங்கள் அனுமதிக்கப்பட்டீர்கள்') : L('Not approved yet', 'இன்னும் அனுமதிக்கப்படவில்லை')); },
    async resend() { const r = await Cloud.resend(); toast(r.ok ? L('Email sent. Check spam too.', 'மின்னஞ்சல் அனுப்பப்பட்டது. ஸ்பேமையும் பார்க்கவும்.') : trouble(r.code)); },
    undo() { if (undo) { undo(); undo = null; $('toast').classList.remove('on'); redraw(); } }
  };
  Object.assign(ACTS, Game.ACTS, Pay.ACTS, Admin.ACTS); Object.assign(FORMS, Game.FORMS, Pay.FORMS);
  let undo = null;
  function undoable(field, id) {
    const before = Store.get(App.user)[field];
    Store.change(App.user, d => { d[field] = d[field].filter(x => x.id !== id); }); redraw();
    toast(L('Deleted', 'நீக்கப்பட்டது')); $('toast').insertAdjacentHTML('beforeend', `<button data-act="undo">${L('Undo', 'மீட்டெடு')}</button>`);
    undo = () => Store.change(App.user, d => { d[field] = before; });
  }

  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o && App.user) Store.change(App.user, d => { d.recent = [o.dataset.open, ...d.recent.filter(x => x !== o.dataset.open)].slice(0, 12); });
    if (!e.target.closest('.pop-w') || e.target.closest('.pop a')) closePops();
    if (e.target.id === 'cmd' || e.target.id === 'sheet' || e.target.closest('dialog a')) closeAll();
    const b = e.target.closest('[data-act]'); if (b && ACTS[b.dataset.act]) return ACTS[b.dataset.act](b);
    if (menu && e.target.closest('.drawer a')) { menu = false; header(lastPage); }
  });
  document.addEventListener('submit', async e => {
    const f = e.target.closest('[data-form]'); if (!f) return;
    e.preventDefault(); const b = f.querySelector('.go, .btn'); if (b.disabled) return; b.disabled = true; b.classList.add('busy');
    try { await FORMS[f.dataset.form](f); } finally { b.disabled = false; b.classList.remove('busy'); }
  });
  document.addEventListener('input', e => {
    if ($('rules') && ['f-pass', 'f-again', 'f-login'].includes(e.target.id)) checkRules();
    const m = $(e.target.id + '-m'); if (m && m.textContent) { m.textContent = ''; e.target.removeAttribute('aria-invalid'); }
    if (e.target.id === 'cmd-q') showFound();
    if (e.target.id === 'q') $('results').innerHTML = Views.results(e.target.value); });
  document.addEventListener('change', e => { const a = e.target.dataset.actChange; if (a === 'cls') syncStream(); if (a === 'list-cls') $('l-items').innerHTML = Views.listItems(e.target.value); });
  document.addEventListener('keyup', e => { const c = $('caps'); if (c && /^f-(pass|again)$/.test(e.target.id) && e.getModifierState) c.hidden = !e.getModifierState('CapsLock'); });
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k' && !AUTH.includes(lastPage)) { e.preventDefault(); return $('cmd').open ? closeAll() : ACTS.find(); }
    if (e.target.id !== 'cmd-q' || e.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); pick(e.key === 'ArrowDown' ? 1 : -1); }
    if (e.key === 'Enter') { e.preventDefault(); const o = $('cmd-list').querySelector('[aria-selected=true]'); if (o) o.click(); }
  });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; closePops(true); if (menu) ACTS.menu(); const r = $('results'); if (r) r.innerHTML = ''; });
  $('skip').addEventListener('click', e => { e.preventDefault(); $('main').querySelector('h1').focus(); });
  addEventListener('hashchange', () => { menu = false; closeAll(); render(true); });
  // With a backend, someone already signed in waits a moment for their account.
  if (Auth.ready) { $('main').innerHTML = `<p class="wrap loading" role="status">${L('Opening your account', 'உங்கள் கணக்கு திறக்கிறது')}</p>`; Auth.ready.then(() => { App.user = Auth.current(); if (App.user && App.user.cls) App.cls = App.user.cls; render(true); }); } else render(true);
})();
