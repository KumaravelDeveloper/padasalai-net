/* Pages anyone can open without logging in. */
(function () {
  const { L, T, esc, icon, mark, row, rows } = UI;
  const V = (window.Views = {});
  const cur = () => App.cls;
  const isStudent = () => !!App.user && App.user.role === 'student';

  const pageHead = (title, sub, tabs) => `<section class="head"><div class="wrap head-in"><h1 tabindex="-1">${title}</h1><p>${sub}</p></div>${tabs || ''}</section>`;
  const classTabs = page => `<nav class="tabs" aria-label="${L('Class', 'வகுப்பு')}"><div class="wrap">${PD.CLASSES.map(c =>
    `<a href="#${page}-${c.id}"${c.id === cur() ? ' aria-current="true"' : ''}>${T(c.name)}</a>`).join('')}</div></nav>`;

  V.results = q => {
    const list = PD.search(q, 12, App.user);
    if (q.trim().length < 2) return '';
    return list.length ? `<div class="results">${rows(list)}</div>`
      : `<div class="results"><p>${L('No matches. Try a subject, class or year, such as “10th Maths”.', 'பொருத்தம் இல்லை. பாடம், வகுப்பு அல்லது ஆண்டைத் தேடவும்.')}</p></div>`;
  };

  V.home = () => `
    <section class="hero"><div class="wrap hero-in">
      <div class="hero-l">
        <h1 tabindex="-1" class="big">${L('Every paper.<br>Every class.<br>Always free.', 'ஒவ்வொரு வினாத்தாள்.<br>ஒவ்வொரு வகுப்பு.<br>எப்போதும் இலவசம்.')}</h1>
        <p class="lead">${L("Tamil Nadu's learning portal for Classes 1 to 12: textbooks, study materials and question papers with answer keys, in Tamil and English medium.", '1–12 வகுப்புகளுக்கான தமிழ்நாட்டின் கல்வித் தளம்: பாடநூல்கள், கற்றல் வளங்கள், விடைக்குறிப்புகளுடன் வினாத்தாள்கள், தமிழ் மற்றும் ஆங்கில வழியில்.')}</p>
        <form class="search" data-form="search" role="search"><label class="sr" for="q">${L('Search', 'தேடு')}</label>${icon('search')}
          <input id="q" type="search" autocomplete="off" placeholder="${L('Try “12th Physics”', '“12ஆம் இயற்பியல்” எனத் தேடுக')}"><button class="btn">${L('Search', 'தேடு')}</button></form>
        <div id="results" aria-live="polite"></div>
      </div>
      <div class="doors">
        ${door('student')}${door('teacher')}
      </div>
    </div></section>
    <section class="wrap sec two">
      <div><h2>${L('Start with your class', 'உங்கள் வகுப்பிலிருந்து தொடங்குங்கள்')}</h2><p class="lead">${L('No login needed. Pick a class to see its textbooks, materials and papers.', 'உள்நுழைவு தேவையில்லை. பாடநூல்கள், வளங்கள், வினாத்தாள்களைக் காண வகுப்பைத் தேர்ந்தெடுக்கவும்.')}</p></div>
      <ul class="classes">${PD.CLASSES.map(c => `<li><b>${c.num}</b><span class="c-name">${T(c.name)}<small>${esc(T(c.level))}</small></span>
        <span class="c-links"><a href="#textbooks-${c.id}">${L('Textbooks', 'பாடநூல்கள்')}</a><a href="#materials-${c.id}">${L('Materials', 'வளங்கள்')}</a><a href="#papers-${c.id}">${L('Papers', 'வினாத்தாள்கள்')}</a></span></li>`).join('')}</ul>
    </section>
    <section class="wrap sec"><div class="stage hero-g band">${Game.scene}${Game.school}<div class="hero-t"><h2>${L('Game corner', 'விளையாட்டு மூலை')}</h2><p>${L('Answer questions, walk to school, collect coins and design your own character. Every class, no login needed.', 'வினாக்களுக்கு விடையளித்து பள்ளிக்கு நடங்கள், நாணயங்களைச் சேகரியுங்கள், உங்கள் கதாபாத்திரத்தை வடிவமையுங்கள். உள்நுழைவு தேவையில்லை.')}</p><div class="acts"><a class="btn" href="#games">${icon('game')}${L('Play now', 'இப்போது விளையாடு')}</a></div></div>
      <div class="walker two-w">${Char.svg({ outfit: 'pavadai', hair: 'plaits', skin: 1, hand: 'book' })}${Char.svg({ outfit: 'hero', hair: 'spiky', skin: 3 })}</div></div></section>
    <section class="pale"><div class="wrap sec two">
      <div><h2>${L('This year’s exams', 'இந்த ஆண்டுத் தேர்வுகள்')}</h2><p class="lead">${L('Papers, syllabus and time tables for every class.', 'அனைத்து வகுப்புகளுக்கும் வினாத்தாள், பாடத்திட்டம், கால அட்டவணை.')}</p></div>
      ${rows(PD.LATEST)}</div></section>
    <section class="green"><div class="wrap sec stat">
      <div><p class="huge">80 கோடி+</p><p class="lead">${L('page views. நன்றி தமிழகம்!', 'பார்வைகள். நன்றி தமிழகம்!')}</p></div>
      <div class="video" id="video"><button data-act="video">${mark()}<span>${icon('play')}${L('Watch Padasalai in 17 seconds', 'பாடசாலை 17 வினாடிகளில்')}</span></button></div>
    </div></section>
    <section class="wrap sec halves">
      ${isStudent() ? '' : `<div><h2>${L('For teachers', 'ஆசிரியர்களுக்கு')}</h2>${rows(PD.TEACH.slice(0, 4))}<a class="more" href="#teachers">${L('All teacher resources', 'அனைத்து ஆசிரியர் வளங்கள்')}</a></div>`}
      <div><h2>${L('Competitive exams', 'போட்டித் தேர்வுகள்')}</h2>${rows(PD.COMP.slice(0, 4))}<a class="more" href="#competitive">${L('All competitive exams', 'அனைத்துப் போட்டித் தேர்வுகள்')}</a></div>
    </section>`;

  function door(role) {
    const s = role === 'student', mine = App.user && App.user.role === role;
    return `<a class="door door-${role}" href="#${mine ? role : 'login-' + role}"><span class="door-art">${mark(role)}</span><span class="door-b"><span class="door-t">${s ? L('Student', 'மாணவர்') : L('Teacher', 'ஆசிரியர்')}</span>
      <span class="door-n">${s ? L('Your subjects, saved papers and exam dates', 'உங்கள் பாடங்கள், சேமித்த வினாத்தாள்கள், தேர்வுத் தேதிகள்') : L('Lesson planner, class lists and teaching kit', 'பாடத் திட்டமிடல், வகுப்புப் பட்டியல்கள், கற்பித்தல் வளங்கள்')}</span>
      <span class="door-go">${mine ? L('Open dashboard', 'முகப்புப் பலகை') : L('Log in', 'உள்நுழைக')}${icon('arrow')}</span></span></a>`;
  }

  V.textbooks = () => {
    const c = PD.cls(cur());
    const list = PD.all.filter(r => r.cls === c.id && (r.kind === 'book' || r.kind === 'syllabus' || r.id === 'practical-11'));
    return pageHead(L('Textbooks', 'பாடநூல்கள்'), L('Samacheer Kalvi textbooks and syllabus, in Tamil and English medium.', 'சமச்சீர் கல்விப் பாடநூல்கள், பாடத்திட்டம், தமிழ் மற்றும் ஆங்கில வழியில்.'), classTabs('textbooks')) + `
      <section class="wrap sec two"><div><h2>${T(c.name)}</h2><p class="lead">${L('Subjects in this set:', 'இத்தொகுப்பில் உள்ள பாடங்கள்:')} ${PD.subjectsFor(c.id).map(s => T(s.name)).join(', ')}.</p></div>${rows(list)}</section>`;
  };

  V.materials = () => {
    const c = PD.cls(cur()), subs = PD.subjectsFor(c.id);
    const groups = PD.isHS(c.id) ? [['lang', ['Languages', 'மொழிகள்']], ...Object.entries(PD.STREAMS)] : [[null, ['Subjects', 'பாடங்கள்']]];
    return pageHead(L('Study materials', 'கற்றல் வளங்கள்'), L('Notes, guides and question banks for every subject.', 'ஒவ்வொரு பாடத்திற்கும் குறிப்புகள், கையேடுகள், வினா வங்கி.'), classTabs('materials')) +
      groups.map(([g, name]) => `<section class="wrap sec two tight"><h2>${T(name)}</h2><ul class="rows">${subs.filter(s => !g || s.stream === g).map(s => row(PD.byId[`mat-${c.id}-${s.id}`], { title: T(s.name) })).join('')}</ul></section>`).join('');
  };

  // Year by exam grid, 11th Standard only.
  V.archive = () => {
    const keys = Object.keys(PD.EXAMS);
    const years = [...new Set(keys.flatMap(k => PD.ARCHIVE_11[k].map(x => x[0].slice(0, 4))))].sort().reverse();
    return `<div class="scroll"><table><thead><tr><th scope="col">${L('Year', 'ஆண்டு')}</th>${keys.map(k => `<th scope="col">${T(PD.EXAMS[k])}</th>`).join('')}</tr></thead><tbody>${years.map(y => `<tr><th scope="row">${y}</th>${keys.map(k => {
      const hit = PD.all.filter(r => r.cls === '11' && r.exam === k && r.year.slice(0, 4) === y);
      return `<td>${hit.length ? hit.map(r => `<a href="${esc(r.url)}" target="_blank" rel="noopener" data-open="${r.id}" aria-label="${esc(T(r.title))}">${esc(T(r.month || r.note))}</a>`).join('') : '<span class="none">—</span>'}</td>`;
    }).join('')}</tr>`).join('')}</tbody></table></div>`;
  };

  V.papers = () => {
    const c = PD.cls(cur()), is11 = c.id === '11';
    const list = PD.all.filter(r => r.cls === c.id && r.kind === 'paper' && (!is11 || r.exam === 'midterm' || r.exam === 'monthly'));
    return pageHead(L('Question papers', 'வினாத்தாள்கள்'), L('Exam papers with answer keys.', 'விடைக்குறிப்புகளுடன் தேர்வு வினாத்தாள்கள்.'), classTabs('papers')) +
      (is11 ? `<section class="wrap sec"><h2>${L('11th papers by year', '11ஆம் வகுப்பு: ஆண்டுவாரியாக')}</h2>${V.archive()}</section>` : '') +
      `<section class="wrap sec two tight"><div><h2>${is11 ? L('Mid-term and monthly', 'இடைப்பருவம் & மாதாந்திரம்') : T(c.name)}</h2>${is11 ? '' : `<p class="lead">${L('The year-by-year archive covers 11th Standard only for now.', 'ஆண்டுவாரித் தொகுப்பு தற்போது 11ஆம் வகுப்புக்கு மட்டும்.')} <a href="#papers-11">${L('See the 11th archive', '11ஆம் வகுப்புத் தொகுப்பு')}</a></p>`}</div>${rows(list)}</section>`;
  };

  // One exam: what it is, how to apply, the official pages and our own materials.
  const ext = (cls, url, text, more = '') => `<a class="btn sm ${cls}" href="${esc(url)}" target="_blank" rel="noopener"${more}>${text}${icon('arrow')}</a>`;
  function exam(r) {
    const mine = isStudent() && r.classes.includes(App.user.cls), name = T(r.title), about = t => ` aria-label="${esc(name + ': ' + t)}"`;
    const site = L('Official website', 'அதிகாரப்பூர்வ இணையதளம்'), mat = L('Study materials', 'கற்றல் வளங்கள்');
    const who = r.classes.map(c => T(PD.cls(c).short)).join(', ');
    return `<li class="exam"><div class="exam-h">${UI.tile(r)}<div><h3>${esc(name)}${who ? ` <span class="for${mine ? ' on' : ''}">${mine ? L('For your class', 'உங்கள் வகுப்புக்கு') : who}</span>` : ''}</h3><p>${esc(T(r.note))}</p></div>${UI.saveBtn(r)}</div>
      ${r.news && UI.daysTo(r.news[2]) >= 0 ? `<p class="news">${T(r.news)}</p>` : ''}<p class="how">${T(r.how)}</p>
      <div class="acts">${r.apply ? ext('', r.apply[0], L(r.apply[1], r.apply[2]), about(L(r.apply[1], r.apply[2]))) : ''}${ext('line', r.site, site, about(site))}${ext('line', r.url, mat, ` data-open="${r.id}"${about(mat)}`)}</div></li>`;
  }
  V.competitive = () => {
    const role = App.user && App.user.role, own = r => (isStudent() && r.classes.includes(App.user.cls) ? 0 : 1);
    const part = (a, title) => `<section class="wrap sec tight">${title ? `<h2>${title}</h2>` : ''}<ul class="exams">${PD.COMP.filter(r => r.audience === a).sort((x, y) => own(x) - own(y)).map(exam).join('')}</ul></section>`;
    const st = L('For students', 'மாணவர்களுக்கு'), te = L('For teachers', 'ஆசிரியர்களுக்கு');
    return pageHead(L('Competitive exams', 'போட்டித் தேர்வுகள்'), role === 'student' ? L('Entrance and scholarship exams for students: how to apply, official websites and study materials.', 'மாணவர்களுக்கான நுழைவு, உதவித்தொகைத் தேர்வுகள்: விண்ணப்பம், இணையதளம், கற்றல் வளங்கள்.') : L('How to apply, official websites and study materials.', 'விண்ணப்பிக்கும் முறை, அதிகாரப்பூர்வ இணையதளங்கள், கற்றல் வளங்கள்.')) +
      (role === 'student' ? part('student', '') : role === 'teacher' ? part('teacher', L('Teacher recruitment', 'ஆசிரியர் பணியமர்வு')) + part('student', L('For your students', 'உங்கள் மாணவர்களுக்கு')) : part('student', st) + part('teacher', te));
  };

  V.teachers = () => pageHead(L('Teachers', 'ஆசிரியர்கள்'), L('Lesson plans, notes of lesson, syllabus and term planning.', 'பாடத்திட்ட வரைவுகள், பாடக்குறிப்புகள், பருவத் திட்டமிடல்.')) + `
    <section class="wrap sec two tight"><h2>${L('Teaching kit', 'கற்பித்தல் வளங்கள்')}</h2>${rows(PD.TEACH)}</section>
    <section class="wrap sec two tight"><h2>${L('Recruitment exams', 'பணியமர்வுத் தேர்வுகள்')}</h2>${rows(PD.COMP.filter(r => r.audience === 'teacher'))}</section>
    ${App.user ? '' : `<section class="green"><div class="wrap sec cta"><div><h2>${L('Plan lessons and share class lists', 'பாடங்களைத் திட்டமிட்டு வகுப்புப் பட்டியல்களைப் பகிருங்கள்')}</h2><p class="lead">${L('A teacher login adds a lesson planner and link lists you can send to your class.', 'ஆசிரியர் உள்நுழைவில் பாடத் திட்டமிடலும், வகுப்புக்கு அனுப்பக்கூடிய இணைப்புப் பட்டியல்களும் உண்டு.')}</p></div><a class="btn white" href="#login-teacher">${L('Teacher login', 'ஆசிரியர் உள்நுழைவு')}</a></div></section>`}`;

  V.contact = () => pageHead(L('Contact', 'தொடர்பு'), L('Ask for a paper, report a broken link or share feedback.', 'வினாத்தாள் கோரிக்கை, உடைந்த இணைப்பு அல்லது கருத்துகளைத் தெரிவிக்கவும்.')) + `
    <section class="wrap sec halves"><ul class="rows">
      ${[[L('Email', 'மின்னஞ்சல்'), 'padasalai.net@gmail.com', 'mailto:padasalai.net@gmail.com'], [L('Telegram', 'டெலிகிராம்'), '@Padasalai_official', 'https://t.me/Padasalai_official'], [L('WhatsApp', 'வாட்ஸ்அப்'), L('Padasalai channel', 'பாடசாலை சேனல்'), 'https://whatsapp.com/channel/0029VaAqUqk9Bb672tBn033m']].map(([n, t, u]) => `<li class="row"><a href="${u}" target="_blank" rel="noopener"><span class="tile">${icon('mail')}</span><span class="row-b"><span class="row-t">${t}</span><span class="row-n">${n}</span></span>${icon('arrow')}</a></li>`).join('')}</ul>
      <form class="form box" data-form="contact"><h2>${L('Write to us', 'எங்களுக்கு எழுதுங்கள்')}</h2>
        <label for="ct-role">${L('I am a', 'நான் ஒரு')}<select id="ct-role"><option>${L('Student', 'மாணவர்')}</option><option>${L('Teacher', 'ஆசிரியர்')}</option><option>${L('Parent', 'பெற்றோர்')}</option></select></label>
        <label for="ct-msg">${L('Message', 'செய்தி')}<textarea id="ct-msg" rows="5" required placeholder="${L('Which paper or material do you need?', 'எந்த வினாத்தாள் அல்லது வளம் தேவை?')}"></textarea></label>
        <button class="btn">${L('Open in my email app', 'மின்னஞ்சல் செயலியில் திற')}</button><p class="hint">${L('This writes the email for you. Press send in your email app.', 'மின்னஞ்சல் தயாராகும். உங்கள் செயலியில் “அனுப்பு” அழுத்தவும்.')}</p></form></section>`;
})();
