/* The frame around every page once someone is logged in: side menu, top bar, phone bar,
   "all pages" sheet, reminders and the Ctrl K search. app.js draws it and handles the clicks. */
(function () {
  const { L, T, esc, icon, when, daysTo } = UI;
  const title = k => T(App.TITLES[k]);
  // The face of the character once someone has designed one, their initial until then.
  const initial = u => (Object.keys((Store.get(u).game || {}).wear || {}).length ? Char.svg(Game.wear(), 'head') : esc([...u.name.trim()][0] || '?').toUpperCase());
  const roleName = u => (u.role === 'student' ? L('Student', 'மாணவர்') : L('Teacher', 'ஆசிரியர்'));
  const mac = /Mac|iPhone|iPad/.test(navigator.platform);

  // Every place in the app, as [address, label, icon], in three groups.
  function groups() {
    const u = App.user, menu = Views.menu(u.role).map(([k, t, i]) => [u.role + (k ? '-' + k : ''), t, i]);
    return [
      [L('My desk', 'என் மேசை'), menu.slice(0, -1)],
      [L('Play', 'விளையாட்டு'), [['games', title('games'), 'game'], ['games-character', L('My character', 'என் கதாபாத்திரம்'), 'shirt'], ['plus', title('plus'), 'star']]],
      [L('Library', 'நூலகம்'), [['textbooks', 'book'], ['materials', 'note'], ['papers', 'paper'], ['competitive', 'trophy'], ...(u.role === 'teacher' ? [['teachers', 'kit', L('Teaching kit', 'கற்பித்தல் வளங்கள்')]] : [])].map(([k, i, t]) => [k, t || title(k), i])],
      [L('Account', 'கணக்கு'), [...(u.admin ? [['admin', title('admin'), 'check']] : []), menu[menu.length - 1], ['contact', title('contact'), 'mail']]]
    ];
  }
  const here = (h, now) => (h === now ? ' aria-current="page"' : '');
  const brand = () => `<a class="brand" href="#${App.user.role}" aria-label="Padasalai.Net"><img src="assets/img/logo.png" alt="" width="42" height="42"><span><b>PADASALAI</b><small>.NET · பாடசாலை</small></span></a>`;
  // Late, today or tomorrow.
  const due = () => Store.get(App.user).plan.filter(p => !p.done && daysTo(p.date) <= 1).sort((a, b) => a.date.localeCompare(b.date));
  const themeBtn = cls => `<button class="${cls}" data-act="theme" aria-label="${UI.dark ? L('Use light colours', 'வெளிர் நிறம்') : L('Use dark colours', 'அடர் நிறம்')}">${icon(UI.dark ? 'sun' : 'moon')}</button>`;
  const langBtn = () => `<button class="chipbtn" data-act="lang" lang="${UI.lang === 'ta' ? 'en' : 'ta'}">${UI.lang === 'ta' ? 'EN' : 'தமிழ்'}</button>`;

  const side = now => `${brand()}
    <nav aria-label="${L('Main menu', 'முதன்மைப் பட்டி')}">${groups().map(([g, l]) => `<p>${g}</p>${l.map(([h, t, i]) => `<a href="#${h}"${here(h, now)}>${icon(i)}${t}</a>`).join('')}`).join('')}</nav>
    <div class="side-u"><span class="ava">${initial(App.user)}</span><span class="side-n"><b>${esc(App.user.name)}</b><small>${roleName(App.user)}</small></span><button class="iconbtn" data-act="logout" aria-label="${L('Log out', 'வெளியேறு')}">${icon('out')}</button></div>`;

  function top() {
    const u = App.user, d = due(), n = d.length;
    const bell = n ? L(`Reminders: ${n} due`, `நினைவூட்டல்கள்: ${n}`) : L('Reminders: none due', 'நினைவூட்டல்கள் இல்லை');
    return `<div class="tb">${brand()}
      <button class="find" data-act="find">${icon('search')}<span>${L('Search papers, notes and pages', 'வினாத்தாள், குறிப்பு, பக்கம் தேடுக')}</span><kbd>${mac ? '⌘' : 'Ctrl'} K</kbd></button>
      <div class="bar-r"><button class="iconbtn find-s" data-act="find" aria-label="${L('Search', 'தேடு')}">${icon('search')}</button><a class="coin-link wide-only" href="#games">${Game.purse(Game.coins()).replace(' id="g-purse"', '')}</a>${langBtn()}${themeBtn('iconbtn wide-only')}
      <div class="pop-w"><button class="iconbtn" data-act="pop" data-for="pop-bell" aria-expanded="false" aria-controls="pop-bell" aria-label="${bell}">${icon('bell')}${n ? `<b class="badge-n">${n}</b>` : ''}</button>
        <div class="pop" id="pop-bell" hidden><h2>${L('Reminders', 'நினைவூட்டல்கள்')}</h2>${n ? `<ul>${d.slice(0, 5).map(p => `<li><b>${esc(p.title)}</b><small>${esc(Views.subjectName(p))}</small><time class="${daysTo(p.date) < 0 ? 'late' : ''}">${when(p.date)}</time></li>`).join('')}</ul>` : `<p>${L('Nothing due today or tomorrow.', 'இன்றும் நாளையும் எதுவும் இல்லை.')}</p>`}<a href="#${u.role}-planner">${L('Open planner', 'திட்டத்தைத் திற')}</a></div></div>
      <div class="pop-w"><button class="ava" data-act="pop" data-for="pop-me" aria-expanded="false" aria-controls="pop-me" aria-label="${L('Account menu', 'கணக்குப் பட்டி')}">${initial(u)}</button>
        <div class="pop pop-m" id="pop-me" hidden><h2>${esc(u.name)}</h2><p>${roleName(u)}</p><a href="#${u.role}-profile">${icon('user')}${L('Profile', 'சுயவிவரம்')}</a><a href="#home">${icon('globe')}${L('Public home page', 'பொது முகப்பு')}</a>
        <button data-act="theme">${icon(UI.dark ? 'sun' : 'moon')}${UI.dark ? L('Light colours', 'வெளிர் நிறம்') : L('Dark colours', 'அடர் நிறம்')}</button><button data-act="logout">${icon('out')}${L('Log out', 'வெளியேறு')}</button></div></div></div></div>`;
  }

  function bottom(now) {
    const r = App.user.role;
    const l = [[r, L('Home', 'முகப்பு'), 'home'], [r + '-planner', L('Planner', 'திட்டம்'), 'cal'], r === 'teacher' ? ['teacher-lists', L('Lists', 'பட்டியல்'), 'list'] : ['papers', L('Papers', 'தாள்கள்'), 'paper'], r === 'teacher' ? [r + '-saved', L('Saved', 'சேமிப்பு'), 'save'] : ['games', L('Games', 'கேம்ஸ்'), 'game']];
    return l.map(([h, t, i]) => `<a href="#${h}"${here(h, now)}>${icon(i)}<span>${t}</span></a>`).join('') + `<button data-act="more" aria-haspopup="dialog"${l.some(x => x[0] === now) ? '' : ' class="on"'}>${icon('grid')}<span>${L('More', 'மேலும்')}</span></button>`;
  }
  const sheet = now => `<div class="sheet-h"><span class="ava">${initial(App.user)}</span><h2>${esc(App.user.name)}<small>${roleName(App.user)}</small></h2><button class="iconbtn" data-act="close" aria-label="${L('Close', 'மூடு')}">${icon('x')}</button></div>
    ${groups().map(([g, l]) => `<h3>${g}</h3><div class="sheet-g">${l.map(([h, t, i]) => `<a href="#${h}"${here(h, now)}><span class="tile">${icon(i)}</span>${t}</a>`).join('')}</div>`).join('')}
    <button class="btn line wide" data-act="logout">${icon('out')}${L('Log out', 'வெளியேறு')}</button>`;

  /* ---------- Ctrl K: pages first, then every link in the library ---------- */
  const cmd = () => `<div class="cmd-in">${icon('search')}<input id="cmd-q" type="text" role="combobox" aria-expanded="true" aria-controls="cmd-list" aria-autocomplete="list" autocomplete="off" aria-label="${L('Search papers, notes and pages', 'வினாத்தாள், குறிப்பு, பக்கம் தேடுக')}" placeholder="${L('Try “10th quarterly”', '“10ஆம் காலாண்டு” எனத் தேடுக')}"><button class="chipbtn" data-act="close">${L('Close', 'மூடு')}</button></div><div id="cmd-list" role="listbox" aria-label="${L('Results', 'முடிவுகள்')}"></div>`;
  function found(q) {
    const pages = App.user ? groups().flatMap(g => g[1]) : [['textbooks', 'book'], ['materials', 'note'], ['papers', 'paper'], ['competitive', 'trophy'], ['games', 'game'], ['plus', 'star'], ['teachers', 'kit'], ['contact', 'mail']].map(([k, i]) => [k, title(k), i]).concat([['login-student', L('Student login', 'மாணவர் உள்நுழைவு'), 'user'], ['login-teacher', L('Teacher login', 'ஆசிரியர் உள்நுழைவு'), 'user']]);
    const s = q.trim().toLowerCase(), p = pages.filter(x => x[1].toLowerCase().includes(s)), r = PD.search(q, 10, App.user); let n = 0;
    const opt = (href, i, t, note, more = '') => `<a role="option" tabindex="-1" id="co-${n}" aria-selected="${!n++}" href="${esc(href)}"${more}>${i}<span><b>${esc(t)}</b>${note ? `<small>${esc(note)}</small>` : ''}</span></a>`;
    const out = (p.length ? `<p>${L('Pages', 'பக்கங்கள்')}</p>` + p.map(([h, t, i]) => opt('#' + h, `<span class="tile">${icon(i)}</span>`, t)).join('') : '') +
      (r.length ? `<p>${L('Library', 'நூலகம்')}</p>` + r.map(x => opt(x.url, UI.tile(x), T(x.title), T(x.note), ` target="_blank" rel="noopener" data-open="${x.id}"`)).join('') : '');
    return out || `<p class="none">${L('No matches. Try a subject, class or year.', 'பொருத்தம் இல்லை. பாடம், வகுப்பு அல்லது ஆண்டைத் தேடவும்.')}</p>`;
  }
  window.Shell = { side, top, bottom, sheet, cmd, found, themeBtn };
})();
