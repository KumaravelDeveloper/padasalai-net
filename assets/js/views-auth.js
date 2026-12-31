/* Log in, create account and forgot password: a light green morning with one card and two roles. */
(function () {
  const { L, T, esc, icon, options, classOptions } = UI;
  const V = window.Views;
  const isS = r => r === 'student';
  const word = r => (isS(r) ? L('Student', 'மாணவர்') : L('Teacher', 'ஆசிரியர்'));

  /* ---------- the Padasalai mark drawn as dots and lines, over clouds, hills and a school ---------- */
  const arc = (cx, cy, r, a, b, n) => Array.from({ length: n }, (_, i) => { const t = (a + ((b - a) * i) / (n - 1)) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; });
  const f = n => n.toFixed(1);
  const link = p => `<polyline points="${p.map(q => q.map(f).join()).join(' ')}"/>`;
  const dots = (p, r) => p.map((q, i) => `<circle class="halo" cx="${f(q[0])}" cy="${f(q[1])}" r="${r * 2.8}"/><circle class="tw t${i % 4}" cx="${f(q[0])}" cy="${f(q[1])}" r="${r}"/>`).join('');
  const group = (cls, lines, r) => `<g class="${cls}">${lines.map(link).join('')}${dots(lines.flat(), r)}</g>`;
  const constellation = `<svg class="stars-mark" viewBox="20 20 290 380" aria-hidden="true">
    ${group('c-teacher', [[...arc(160, 212, 78, 180, 0, 9), [238, 172], [238, 138]], [[160, 290], [160, 335], [160, 385]], arc(160, 200, 40, 0, 360, 9)], 3.2)}
    ${group('c-student', [arc(238, 82, 54, 180, 0, 7), arc(238, 68, 26, 0, 360, 8)], 2.8)}</svg>`;
  const cloud = (x, y, k) => `<g class="cloud"><path transform="translate(${x} ${y}) scale(${k})" d="M0 40a26 26 0 0 1 8-51 38 38 0 0 1 72-9 30 30 0 0 1 46 26 18 18 0 0 1-2 34z"/></g>`;
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-4 0C-2-60 4-110 14-150l7 2C12-108 6-60 5 0z"/>${[-160, -125, -90, -50, -15, 20, 200].map(a => `<path transform="translate(17 -150) rotate(${a})" d="M0 0Q34-22 74 4 36-6 0 5z"/>`).join('')}</g>`;
  const windows = Array.from({ length: 9 }, (_, i) => `<rect x="${1010 + i * 44}" y="794" width="20" height="26"/>`).join('');
  const sky = `<div class="sky" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice"><circle cx="1330" cy="180" r="62" fill="var(--sky-s)"/>
    <g fill="var(--sky-w)">${cloud(180, 170, 1.3)}${cloud(1120, 120, 1)}${cloud(720, 250, 0.9)}${cloud(1400, 420, 1.2)}</g>
    <path fill="var(--sky-1)" d="M0 760Q200 660 430 730T860 700T1260 720T1600 670V900H0z"/><path fill="var(--sky-2)" d="M0 820Q260 740 560 800T1100 790T1600 780V900H0z"/><path fill="var(--sky-3)" d="M0 862Q400 832 800 852T1600 846V900H0z"/>
    <g fill="var(--sky-t)">${palm(662, 860, 0.62)}${palm(1500, 860, 1.15)}${palm(96, 862, 0.9)}</g>
    <g transform="translate(204 428) scale(.5)"><path fill="var(--sky-r)" d="M972 786L1006 752H1396L1430 786zM1166 756V716L1201 690 1236 716V756z"/><path fill="var(--sky-b)" d="M990 784H1412V860H990zM1176 758V722L1201 704 1226 722V758z"/><path fill="var(--sky-t)" d="M1199 640h3v60h-3z"/><path fill="#ff8a33" d="M1202 642l30 8-30 9z"/><g fill="var(--sky-o)">${windows}<path d="M1192 726h18v18h-18z"/></g></g></svg></div>`;

  V.sky = sky;

  /* ---------- greeting and clock (app.js keeps them ticking) ---------- */
  V.greeting = () => { const h = new Date().getHours(); return h < 12 ? L('Good morning', 'காலை வணக்கம்') : h < 16 ? L('Good afternoon', 'மதிய வணக்கம்') : L('Good evening', 'மாலை வணக்கம்'); };
  V.today = () => new Date().toLocaleDateString(UI.lang === 'ta' ? 'ta-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  V.clock = () => `<span class="clock"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45"/>${Array.from({ length: 12 }, (_, i) => `<path class="tick-m" transform="rotate(${i * 30} 50 50)" d="M50 11v${i % 3 ? 5 : 10}"/>`).join('')}<path id="ck-h" class="h" d="M50 54V29"/><path id="ck-m" class="m" d="M50 56V19"/><path id="ck-s" class="s" d="M50 60V15"/></svg><time id="ck-t"></time></span>`;
  const TAGS = () => [L('Textbooks, notes and papers in one login.', 'பாடநூல்கள், குறிப்புகள், வினாத்தாள்கள் ஒரே உள்நுழைவில்.'), L('Students: keep exam dates and saved papers.', 'மாணவர்கள்: தேர்வுத் தேதிகள், சேமித்த வினாத்தாள்கள்.'), L('Teachers: plan lessons and send class lists.', 'ஆசிரியர்கள்: பாடத் திட்டம், வகுப்புப் பட்டியல்கள்.')];

  /* ---------- form parts ---------- */
  const PIC = {
    id: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 5.4-1.6 6 0M15 10h3M15 14h3"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 20c1-5 15-5 16 0"/>', book: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>', cap: '<path d="m2 9 10-5 10 5-10 5zM6 11.5V16c3 3 9 3 12 0v-4.5M22 9v6"/>',
    board: '<path d="M3 4h18v11H3zM8 20l2-5M16 20l-2-5M7 8h6M7 11h4"/>', key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8M16 7l3 3"/>', back: '<path d="M19 12H5M11 6l-6 6 6 6"/>', go: '<path d="M5 12h14M13 6l6 6-6 6"/>'
  };
  const pic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${PIC[n]}</svg>`;
  V.pic = pic;
  const input = (id, label, ic, attrs, extra = '') => `<div class="ff"><input id="${id}" placeholder=" " aria-describedby="${id}-m" ${attrs}><label for="${id}">${label}</label>${pic(ic)}${extra}</div><p class="fmsg" id="${id}-m"></p>`;
  const eye = id => `<button type="button" class="eye" data-act="peek" data-for="${id}" aria-pressed="false" aria-label="${L('Show password', 'கடவுச்சொல்லைக் காட்டு')}">${icon('eye')}</button>`;
  const loginField = () => input('f-login', Auth.DEVICE_ONLY ? L('Email or mobile number', 'மின்னஞ்சல் / கைபேசி எண்') : L('Email', 'மின்னஞ்சல்'), 'id', 'name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="100" required');
  const passField = isNew => input('f-pass', L('Password', 'கடவுச்சொல்'), 'lock', `name="password" type="password" autocomplete="${isNew ? 'new-password' : 'current-password'}" maxlength="72" required`, eye('f-pass'));
  const caps = () => `<p class="caps" id="caps" hidden>${L('Caps Lock is on', 'Caps Lock இயக்கத்தில் உள்ளது')}</p>`;
  const stay = () => `<label class="tick stay"><input type="checkbox" id="f-stay"><span>${L('Keep me signed in for 7 days', '7 நாட்களுக்கு உள்நுழைந்தே இருக்கவும்')}<small>${L('Only on your own phone or computer', 'உங்கள் சொந்தக் கைபேசி அல்லது கணினியில் மட்டும்')}</small></span></label>`;
  const consent = role => (isS(role) ? `<label class="tick stay"><input type="checkbox" id="f-consent"><span>${L('I am 18 or older, or my parent or guardian agrees', 'எனக்கு 18 வயது நிறைந்தது, அல்லது பெற்றோர் / பாதுகாவலர் ஒப்புக்கொண்டார்')}<small><a href="#privacy" target="_blank">${L('What we keep about you', 'உங்களைப் பற்றி நாங்கள் வைத்திருப்பவை')}</a></small></span></label>`
    : `<p class="note-in">${L('We check every teacher account before it opens.', 'ஒவ்வொரு ஆசிரியர் கணக்கையும் சரிபார்த்த பின்பே திறப்போம்.')} <a href="#privacy" target="_blank">${L('What we keep about you', 'உங்களைப் பற்றி நாங்கள் வைத்திருப்பவை')}</a></p>`);
  const goBtn = label => `<button class="go"><span>${label}</span>${pic('go')}<svg class="ring" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/></svg><svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button>`;
  const err = '<p class="err" id="err" role="alert" hidden></p>';

  // Shown live while someone types a new password; also checked on submit.
  V.rules = (p, again, login) => [
    ['len', L('At least 8 characters', 'குறைந்தது 8 எழுத்துகள்'), p.length >= 8], ['num', L('One number', 'ஒரு எண்'), /\d/.test(p)],
    ['sym', L('One special character, such as ! or #', '! அல்லது # போன்ற ஒரு சிறப்பு எழுத்து'), /[^\p{L}\p{M}\p{N}\s]/u.test(p)],
    ['own', L('Not the same as your login', 'உள்நுழைவு விவரத்திலிருந்து வேறுபட்டது'), !!p && p.toLowerCase() !== login.trim().toLowerCase()],
    ['same', L('Both passwords match', 'இரு கடவுச்சொற்களும் ஒன்றே'), !!p && p === again]
  ];
  V.rulesHtml = r => r.map(([, t, on]) => `<li class="${on ? 'on' : ''}">${icon('check')}${t}<span class="sr">${on ? L(', done', ', சரி') : ''}</span></li>`).join('');
  const newPass = () => `${passField(true)}<div class="strength" id="strength" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    ${input('f-again', L('Type the password again', 'கடவுச்சொல்லை மீண்டும் உள்ளிடவும்'), 'lock', 'type="password" autocomplete="new-password" maxlength="72" required', eye('f-again'))}
    <ul class="rules" id="rules">${V.rulesHtml(V.rules('', '', ''))}</ul>`;

  const shell = (role, mode, title, sub, inner) => {
    const from = App.lastRole && App.lastRole !== role ? ' slide' : ''; App.lastRole = role;
    return `<section class="auth" data-role="${role}">${sky}
      <div class="auth-in"><div class="hi">${constellation}
        <div class="hi-tx"><p class="hi-date" id="au-date">${V.today()}</p><p class="hi-greet" id="au-greet">${V.greeting()}</p>
          <p class="hi-tag" aria-hidden="true">${TAGS().map((t, i) => `<span${i ? '' : ' class="on"'}>${t}</span>`).join('')}</p></div></div>
      <div class="card"><div class="card-in">
        <div class="hello"><span class="badge">${pic(mode === 'reset' ? 'key' : isS(role) ? 'cap' : 'board')}</span><div><h1 tabindex="-1">${title}</h1><p>${sub}</p></div></div>
        ${mode === 'reset' ? '' : `<nav class="switch${from}" aria-label="${L('Choose who is logging in', 'யார் உள்நுழைகிறீர்கள்')}"><i class="thumb"></i>${['student', 'teacher'].map(r => `<a href="#${mode}-${r}"${r === role ? ' aria-current="true"' : ''}>${pic(isS(r) ? 'cap' : 'board')}${word(r)}</a>`).join('')}</nav>`}
        ${inner}</div>
        ${Auth.DEVICE_ONLY ? `<p class="note">${L('Preview: accounts are kept in this browser only, not on a server. Don’t use a password you use elsewhere.', 'முன்னோட்டம்: கணக்குகள் இந்த உலாவியில் மட்டுமே இருக்கும், சேவையகத்தில் அல்ல. வேறு இடத்தில் பயன்படுத்தும் கடவுச்சொல்லைப் பயன்படுத்த வேண்டாம்.')}</p>` : ''}</div></div></section>`;
  };

  V.login = role => shell(role, 'login', isS(role) ? L('Student login', 'மாணவர் உள்நுழைவு') : L('Teacher login', 'ஆசிரியர் உள்நுழைவு'),
    App.next ? L('Log in to open that page.', 'அந்தப் பக்கத்தைத் திறக்க உள்நுழைக.') : Auth.DEVICE_ONLY ? L('Use your email or mobile number.', 'மின்னஞ்சல் அல்லது கைபேசி எண்ணைப் பயன்படுத்தவும்.') : L('Use your email and password.', 'மின்னஞ்சல், கடவுச்சொல்லைப் பயன்படுத்தவும்.'), `
    <form class="form" data-form="login" data-role="${role}" novalidate>${loginField()}${passField(false)}${caps()}
      <div class="split">${stay()}<a href="#reset-${role}">${L('Forgot password?', 'கடவுச்சொல் மறந்ததா?')}</a></div>
      ${err}${goBtn(isS(role) ? L('Log in as student', 'மாணவராக உள்நுழைக') : L('Log in as teacher', 'ஆசிரியராக உள்நுழைக'))}</form>
    ${Auth.DEVICE_ONLY ? `<button class="ghost" data-act="demo" data-role="${role}">${isS(role) ? L('Try a demo student', 'மாதிரி மாணவர் கணக்கு') : L('Try a demo teacher', 'மாதிரி ஆசிரியர் கணக்கு')}</button>` : ''}
    <p class="alt">${L('New here?', 'புதியவரா?')} <a href="#register-${role}">${L('Create an account', 'கணக்கை உருவாக்கு')}</a></p>`);

  V.register = role => shell(role, 'register', isS(role) ? L('New student account', 'புதிய மாணவர் கணக்கு') : L('New teacher account', 'புதிய ஆசிரியர் கணக்கு'), L('It takes about a minute.', 'ஒரு நிமிடம் போதும்.'), `
    <form class="form" data-form="register" data-role="${role}" novalidate>
      ${input('f-name', L('Name', 'பெயர்'), 'user', 'autocomplete="name" maxlength="60" required')}${loginField()}
      <div class="plain">${profileFields(role)}</div>${newPass()}${caps()}${stay()}${Auth.DEVICE_ONLY ? '' : consent(role)}
      ${err}${goBtn(L('Create account', 'கணக்கை உருவாக்கு'))}</form>
    <p class="alt">${L('Already have an account?', 'ஏற்கனவே கணக்கு உள்ளதா?')} <a href="#login-${role}">${L('Log in', 'உள்நுழைக')}</a></p>`);

  V.reset = role => shell(role, 'reset', L('Reset your password', 'கடவுச்சொல்லை மீட்டமை'), L('Enter the login you signed up with.', 'பதிவு செய்த உள்நுழைவு விவரத்தை உள்ளிடவும்.'), `
    <form class="form" data-form="reset" data-role="${role}" novalidate>${loginField()}${err}${goBtn(L('Send reset link', 'மீட்டமைப்பு இணைப்பை அனுப்பு'))}</form>
    <p class="alt"><a class="backlink" href="#login-${role}">${pic('back')}${L('Back to log in', 'உள்நுழைவுக்குத் திரும்பு')}</a></p>`);

  // Also used on the Profile page.
  const profileFields = V.profileFields = (role, u = {}) => role === 'student' ? `
      <div class="pair"><label for="f-cls">${L('Class', 'வகுப்பு')}<select id="f-cls" data-act-change="cls">${classOptions(u.cls || App.cls)}</select></label>
      <label for="f-medium">${L('Medium', 'பயிற்று மொழி')}<select id="f-medium">${options([['tamil', L('Tamil', 'தமிழ்')], ['english', L('English', 'ஆங்கிலம்')]], u.medium)}</select></label></div>
      <label for="f-stream" id="stream-row"${PD.isHS(u.cls || App.cls) ? '' : ' hidden'}>${L('Group', 'பிரிவு')}<select id="f-stream">${options(Object.entries(PD.STREAMS).map(([k, v]) => [k, T(v)]), u.stream)}</select></label>` : `
      <fieldset><legend>${L('Classes you teach', 'கற்பிக்கும் வகுப்புகள்')}</legend><div class="picks" id="f-classes">${PD.CLASSES.map(c => `<label class="pick"><input type="checkbox" id="fc-${c.id}" value="${c.id}"${(u.classes || []).includes(c.id) ? ' checked' : ''}><span aria-hidden="true">${c.num}</span><span class="sr">${T(c.name)}</span></label>`).join('')}</div></fieldset>
      <label for="f-subject">${L('Main subject', 'முதன்மைப் பாடம்')}<input id="f-subject" list="subjects" maxlength="40" value="${esc(u.subject || '')}"></label>
      <datalist id="subjects">${[...new Set(['12', '10', 'primary'].flatMap(c => PD.subjectsFor(c).map(s => T(s.name))))].map(s => `<option value="${esc(s)}">`).join('')}</datalist>`;
})();
