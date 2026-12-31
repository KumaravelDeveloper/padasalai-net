/* The student and teacher dashboards, shown after login. */
(function () {
  const { L, T, esc, icon, rows, when, daysTo, options, classOptions, letterTile } = UI;
  const V = window.Views;
  // [address, label, icon]. Profile stays last: the side menu lists it under Account.
  const MENU = {
    student: () => [['', L('Overview', 'கண்ணோட்டம்'), 'home'], ['planner', L('Study planner', 'படிப்புத் திட்டம்'), 'cal'], ['saved', L('Saved', 'சேமித்தவை'), 'save'], ['profile', L('Profile', 'சுயவிவரம்'), 'user']],
    teacher: () => [['', L('Overview', 'கண்ணோட்டம்'), 'home'], ['planner', L('Lesson planner', 'பாடத் திட்டம்'), 'cal'], ['lists', L('Class lists', 'வகுப்புப் பட்டியல்கள்'), 'list'], ['saved', L('Saved', 'சேமித்தவை'), 'save'], ['profile', L('Profile', 'சுயவிவரம்'), 'user']]
  };
  V.menu = role => MENU[role]();
  const pick = ids => ids.map(id => PD.byId[id]).filter(Boolean);
  const byDate = (a, b) => a.date.localeCompare(b.date);
  const empty = (t, a) => `<p class="empty">${t}${a ? ` ${a}` : ''}</p>`;
  const block = (title, body, link) => `<section class="block"><div class="block-h"><h2>${title}</h2>${link || ''}</div>${body}</section>`;
  const subjectsOf = (u, d) => {
    const all = PD.subjectsFor(u.cls);
    if (d.subjects) return all.filter(s => d.subjects.includes(s.id));
    return PD.isHS(u.cls) ? all.filter(s => s.stream === 'lang' || s.stream === u.stream) : all;
  };

  // "10th Physics", in the language on screen.
  const subjectName = V.subjectName = p => {
    const s = ['12', '10', 'primary'].flatMap(PD.subjectsFor).find(x => x.name.includes(p.subject));
    return (p.cls ? T(PD.cls(p.cls).short) + ' ' : '') + (s ? T(s.name) : p.subject);
  };

  function planRow(p) {
    const late = !p.done && daysTo(p.date) < 0;
    return `<li class="plan${p.done ? ' done' : ''}"><label class="tick"><input type="checkbox" data-act="done" data-id="${p.id}"${p.done ? ' checked' : ''}><span><b>${esc(p.title)}</b><small>${p.kind === 'exam' ? L('Exam', 'தேர்வு') + ', ' : ''}${esc(subjectName(p))}</small></span></label>
      <time class="${late ? 'late' : ''}" datetime="${p.date}">${when(p.date)}</time><button class="iconbtn" data-act="plan-del" data-id="${p.id}" aria-label="${esc(L('Delete', 'நீக்கு') + ': ' + p.title)}">${icon('trash')}</button></li>`;
  }
  const planList = l => `<ul class="plans">${l.map(planRow).join('')}</ul>`;

  const SUBS = {
    planner: () => (App.user.role === 'student' ? L('Tasks and exam dates, in order.', 'பணிகளும் தேர்வுத் தேதிகளும், வரிசையாக.') : L('Lessons for each class, in order.', 'ஒவ்வொரு வகுப்பின் பாடங்கள், வரிசையாக.')),
    lists: () => L('Pick links once, then send them to a class.', 'இணைப்புகளைத் தேர்ந்தெடுத்து வகுப்புக்கு அனுப்புங்கள்.'),
    saved: () => L('Links you kept, and the last ones you opened.', 'நீங்கள் சேமித்தவை, கடைசியாகத் திறந்தவை.'),
    profile: () => L('Your details decide what the overview shows.', 'கண்ணோட்டத்தில் தோன்றுபவை இந்த விவரங்களைப் பொறுத்தவை.')
  };
  const frame = (role, sub, body) => `<div class="wrap dash"><header class="dash-top"><h1 tabindex="-1">${MENU[role]().find(m => m[0] === sub)[1]}</h1><p>${SUBS[sub]()}</p></header>${body}</div>`;

  /* ---------- overview parts ---------- */
  const ring = (n, of) => `<div class="ring" role="img" aria-label="${L(`${n} of ${of} done`, `${of}-இல் ${n} முடிந்தது`)}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="42"/><circle class="arc" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${Math.round(n / of * 100)} 100"/></svg><span aria-hidden="true"><b>${n}/${of}</b>${L('done', 'முடிந்தது')}</span></div>`;
  function welcome(role, chips, d, cta) {
    const u = App.user, n = d.plan.filter(p => p.done).length;
    return `<section class="welcome dash-top">${V.sky}<div><p>${V.today()}</p><h1 tabindex="-1">${V.greeting()}, ${esc(u.name)}</h1>
      <ul class="chips">${chips.filter(Boolean).map(c => `<li>${esc(c)}</li>`).join('')}${u.demo ? `<li class="demo">${L('Demo account, sample entries', 'மாதிரிக் கணக்கு')}</li>` : ''}</ul><a class="btn hot" href="#${role}-planner">${icon('plus')}${cta}</a></div>${d.plan.length ? ring(n, d.plan.length) : ''}</section>`;
  }
  const stat = (h, i, n, label) => `<a class="stat-t" href="#${h}"><span class="tile">${icon(i)}</span><b>${n}</b><span>${label}</span></a>`;
  // green: the library. orange: your own things.
  const quick = l => `<section><h2 class="quick-h">${L('Quick actions', 'விரைவுச் செயல்கள்')}</h2><ul class="quick">${l.map(([h, i, t, mine]) => `<li><a href="#${h}"${mine ? ' class="mine"' : ''}><span class="tile">${icon(i)}</span>${t}</a></li>`).join('')}</ul></section>`;
  // The next seven days. Pressing a day opens the planner with that date filled in.
  function week(d) {
    const days = Array.from({ length: 7 }, (_, i) => Store.inDays(i)), loc = UI.lang === 'ta' ? 'ta-IN' : 'en-IN';
    return `<section class="block"><div class="block-h"><h2>${L('Next 7 days', 'அடுத்த 7 நாட்கள்')}</h2></div><ol class="week">${days.map((day, i) => {
      const at = new Date(day + 'T00:00'), l = d.plan.filter(p => !p.done && p.date === day), f = o => at.toLocaleDateString(loc, o);
      return `<li${i ? '' : ' class="today"'}><button data-act="plan-on" data-date="${day}" aria-label="${esc(`${i ? '' : L('Today', 'இன்று') + ', '}${f({ weekday: 'long', day: 'numeric', month: 'long' })}. ${l.length ? l.map(p => p.title).join(', ') : L('Nothing planned', 'திட்டம் இல்லை')}. ${L('Add', 'சேர்')}`)}"><span class="wd">${i ? f({ weekday: 'short' }) : L('Today', f({ weekday: 'short' }))}</span><b>${at.getDate()}</b>
        ${l.slice(0, 2).map(p => `<span class="ev${p.kind === 'exam' ? ' ex' : ''}">${esc(p.kind === 'exam' ? L('Exam', 'தேர்வு') + ': ' + subjectName(p) : subjectName(p))}</span>`).join('')}${l.length > 2 ? `<span class="ev-n">+${l.length - 2}</span>` : ''}${l.length ? `<span class="dots">${l.slice(0, 3).map(p => `<i${p.kind === 'exam' ? ' class="ex"' : ''}></i>`).join('')}</span>` : ''}</button></li>`;
    }).join('')}</ol></section>`;
  }
  function progress(d, title) {
    const g = {}; for (const p of d.plan) { const k = subjectName(p); (g[k] = g[k] || [0, 0])[1]++; if (p.done) g[k][0]++; }
    const l = Object.entries(g).sort((a, b) => b[1][1] - a[1][1]).slice(0, 5);
    return l.length ? block(title, `<ul class="meters">${l.map(([k, [n, of]]) => `<li><span>${esc(k)}</span><small>${L(`${n} of ${of} done`, `${n}/${of} முடிந்தது`)}</small><i><b style="width:${n / of * 100}%"></b></i></li>`).join('')}</ul>`) : '';
  }
  const inWeek = l => l.filter(p => daysTo(p.date) >= 0 && daysTo(p.date) < 7).length;
  const inDaysText = p => (daysTo(p.date) === 0 ? L('Today', 'இன்று') : daysTo(p.date) + ' ' + (daysTo(p.date) === 1 ? L('day', 'நாள்') : L('days', 'நாட்கள்')));

  V.student = sub => {
    const u = App.user, d = Store.get(u), c = PD.cls(u.cls), k = u.cls;
    if (sub) return frame('student', sub, shared[sub](u, d));
    const open = d.plan.filter(p => !p.done).sort(byDate), exam = open.find(p => p.kind === 'exam' && daysTo(p.date) >= 0);
    const papers = ['half', 'quarterly', 'public', 'midterm', 'monthly'].map(e => PD.all.find(r => r.cls === k && r.exam === e)).filter(Boolean).slice(0, 4); // newest of each exam
    const comp = PD.COMP.filter(r => r.classes.includes(k)), recent = pick(d.recent).slice(0, 3);
    return `<div class="wrap dash">
      ${welcome('student', [T(c.name), u.medium === 'tamil' ? L('Tamil medium', 'தமிழ் வழி') : L('English medium', 'ஆங்கில வழி'), PD.isHS(k) && u.stream ? T(PD.STREAMS[u.stream]) : ''], d, L('Add a task or exam', 'பணி / தேர்வைச் சேர்'))}
      <div class="stats"><section class="next">${exam ? `<p>${L('Next exam', 'அடுத்த தேர்வு')}</p><p class="count">${inDaysText(exam)}</p><p><b>${esc(subjectName(exam))}</b>, ${esc(exam.title)}</p>` : `<p class="count sm">${L('When is your next exam?', 'அடுத்த தேர்வு எப்போது?')}</p><a class="btn white" href="#student-planner">${L('Add a date', 'தேதியைச் சேர்')}</a>`}</section>
      ${stat('student-planner', 'clock', inWeek(open), L('due in 7 days', '7 நாட்களில்'))}${stat('student-planner', 'check', d.plan.length - open.length, L('tasks done', 'முடிந்த பணிகள்'))}${stat('student-saved', 'save', pick(d.saved).length, L('saved links', 'சேமித்த இணைப்புகள்'))}</div>
      ${quick([['textbooks-' + k, 'book', L('Textbooks', 'பாடநூல்கள்')], ['materials-' + k, 'note', L('Study materials', 'கற்றல் வளங்கள்')], ['papers-' + k, 'paper', L('Question papers', 'வினாத்தாள்கள்')], ['competitive', 'trophy', L('Competitive exams', 'போட்டித் தேர்வுகள்')], ['student-planner', 'cal', L('Planner', 'திட்டம்'), 1], ['student-saved', 'save', L('Saved', 'சேமித்தவை'), 1]])}
      ${week(d)}
      <div class="cols"><div>
      ${block(L('My subjects', 'என் பாடங்கள்'), `<ul class="subs">${subjectsOf(u, d).map(s => { const r = PD.byId[`mat-${k}-${s.id}`]; return `<li><a href="${esc(r.url)}" target="_blank" rel="noopener" data-open="${r.id}">${letterTile(s)}<span><b>${T(s.name)}</b><small>${T([s.name[1], s.name[0]])}</small></span></a></li>`; }).join('')}</ul>`, `<a href="#student-profile">${L('Change subjects', 'பாடங்களை மாற்று')}</a>`)}
      ${block(L(`${c.short[0]} question papers`, `${c.short[1]} வினாத்தாள்கள்`), rows(papers), `<a href="#papers-${k}">${L('All papers', 'அனைத்தும்')}</a>`)}
      ${recent.length ? block(L('Recently opened', 'சமீபத்தில் திறந்தவை'), rows(recent)) : ''}
      </div><div>
      ${block(L('Game corner', 'விளையாட்டு மூலை'), `<div class="g-mini">${Char.svg(Game.wear())}<div>${Game.purse(Game.coins()).replace(' id="g-purse"', '')}<p>${L('Win coins for new clothes and hats.', 'புதிய உடைகளுக்கும் தொப்பிகளுக்கும் நாணயங்களை வெல்லுங்கள்.')}</p><a class="btn" href="#games">${icon('game')}${L('Play', 'விளையாடு')}</a></div></div>`, `<a href="#games-character">${L('My character', 'என் கதாபாத்திரம்')}</a>`)}
      ${block(L('Up next', 'அடுத்து'), open.length ? planList(open.slice(0, 4)) : empty(L('Nothing planned yet.', 'இன்னும் திட்டமிடவில்லை.')), `<a href="#student-planner">${L('Planner', 'திட்டம்')}</a>`)}
      ${progress(d, L('Progress by subject', 'பாடவாரி முன்னேற்றம்'))}
      ${block(L('This year’s exams', 'இந்த ஆண்டுத் தேர்வுகள்'), rows(PD.LATEST))}
      ${comp.length ? block(L('Exams for your class', 'உங்கள் வகுப்புக்கான தேர்வுகள்'), rows(comp), `<a href="#competitive">${L('How to apply', 'விண்ணப்பிக்கும் முறை')}</a>`) : ''}</div></div></div>`;
  };

  V.teacher = sub => {
    const u = App.user, d = Store.get(u);
    if (u.status && u.status !== 'ok' && !u.admin && sub !== 'profile') return `<div class="wrap dash"><section class="block hold"><span class="tile">${icon('clock')}</span><h1 tabindex="-1">${u.status === 'refused' ? L('We could not approve this account', 'இக்கணக்கை அனுமதிக்க இயலவில்லை') : L('We are checking your account', 'உங்கள் கணக்கைச் சரிபார்க்கிறோம்')}</h1>
      <p>${u.status === 'refused' ? L('If you teach at a school, write to padasalai.net@gmail.com with your school’s name.', 'நீங்கள் பள்ளியில் கற்பிப்பவர் எனில், பள்ளியின் பெயருடன் padasalai.net@gmail.com-க்கு எழுதவும்.') : L('The lesson planner and class lists open once we approve you. The library and games work now.', 'நாங்கள் அனுமதித்ததும் பாடத் திட்டமும் வகுப்புப் பட்டியல்களும் திறக்கும். நூலகமும் விளையாட்டுகளும் இப்போதே செயல்படும்.')}</p>
      ${u.verified ? '' : `<p>${L(`Also open the email we sent to ${esc(u.email)} and confirm your address.`, `மேலும் ${esc(u.email)}-க்கு அனுப்பிய மின்னஞ்சலைத் திறந்து முகவரியை உறுதிசெய்யவும்.`)}</p>`}
      <div class="acts"><button class="btn" data-act="recheck">${L('Check again', 'மீண்டும் பார்')}</button>${u.verified ? '' : `<button class="btn line" data-act="resend">${L('Send the email again', 'மின்னஞ்சலை மீண்டும் அனுப்பு')}</button>`}<a class="btn line" href="#materials">${L('Open the library', 'நூலகத்தைத் திற')}</a></div></section></div>`;
    if (sub) return frame('teacher', sub, shared[sub](u, d));
    const open = d.plan.filter(p => !p.done).sort(byDate), next = open.find(p => daysTo(p.date) >= 0);
    return `<div class="wrap dash">
      ${welcome('teacher', [u.subject, ...(u.classes || []).map(c => T(PD.cls(c).name))], d, L('Plan a lesson', 'பாடத்தைத் திட்டமிடு'))}
      <div class="stats"><section class="next">${next ? `<p>${L('Next lesson', 'அடுத்த பாடம்')}</p><p class="count">${when(next.date)}</p><p><b>${esc(subjectName(next))}</b>, ${esc(next.title)}</p>` : `<p class="count sm">${L('What are you teaching next?', 'அடுத்து எதைக் கற்பிக்கிறீர்கள்?')}</p><a class="btn white" href="#teacher-planner">${L('Plan a lesson', 'பாடத்தைத் திட்டமிடு')}</a>`}</section>
      ${stat('teacher-planner', 'clock', inWeek(open), L('lessons in 7 days', '7 நாட்களில் பாடங்கள்'))}${stat('teacher-lists', 'list', d.lists.length, L('class lists', 'வகுப்புப் பட்டியல்கள்'))}${stat('teacher-saved', 'save', pick(d.saved).length, L('saved links', 'சேமித்த இணைப்புகள்'))}</div>
      ${quick([['teachers', 'kit', L('Teaching kit', 'கற்பித்தல் வளங்கள்')], ['materials', 'note', L('Study materials', 'கற்றல் வளங்கள்')], ['papers', 'paper', L('Question papers', 'வினாத்தாள்கள்')], ['textbooks', 'book', L('Textbooks', 'பாடநூல்கள்')], ['teacher-planner', 'cal', L('Lesson planner', 'பாடத் திட்டம்'), 1], ['teacher-lists', 'list', L('New class list', 'புதிய பட்டியல்'), 1]])}
      ${week(d)}
      <div class="cols"><div>
      ${block(L('Next lessons', 'அடுத்த பாடங்கள்'), open.length ? planList(open.slice(0, 5)) : empty(L('No lessons planned yet.', 'பாடங்கள் திட்டமிடப்படவில்லை.')), `<a href="#teacher-planner">${L('Planner', 'திட்டம்')}</a>`)}
      ${block(L('My classes', 'என் வகுப்புகள்'), (u.classes || []).length ? `<ul class="classes mini">${u.classes.map(k => { const c = PD.cls(k); return `<li><b>${c.num}</b><span class="c-links"><a href="#textbooks-${k}">${L('Textbooks', 'பாடநூல்கள்')}</a><a href="#materials-${k}">${L('Materials', 'வளங்கள்')}</a><a href="#papers-${k}">${L('Papers', 'வினாத்தாள்கள்')}</a></span></li>`; }).join('')}</ul>` : empty(L('Add the classes you teach.', 'கற்பிக்கும் வகுப்புகளைச் சேர்க்கவும்.')), `<a href="#teacher-profile">${L('Change', 'மாற்று')}</a>`)}
      ${block(L('Teaching kit', 'கற்பித்தல் வளங்கள்'), rows(PD.TEACH))}
      </div><div>
      ${block(L('Class lists', 'வகுப்புப் பட்டியல்கள்'), d.lists.length ? d.lists.slice(0, 2).map(listCard).join('') : empty(L('Pick links once, then send them to a class.', 'இணைப்புகளைத் தேர்ந்தெடுத்து வகுப்புக்கு அனுப்புங்கள்.')), `<a href="#teacher-lists">${L('New list', 'புதிய பட்டியல்')}</a>`)}
      ${progress(d, L('Progress by class', 'வகுப்புவாரி முன்னேற்றம்'))}
      ${block(L('Recruitment exams', 'பணியமர்வுத் தேர்வுகள்'), rows(PD.COMP.filter(r => r.audience === 'teacher')), `<a href="#competitive">${L('How to apply', 'விண்ணப்பிக்கும் முறை')}</a>`)}</div></div></div>`;
  };

  const listCard = l => `<article class="list"><h3>${esc(l.title)}</h3><p>${esc(T(PD.cls(l.cls).name))}, ${l.items.length} ${l.items.length === 1 ? L('link', 'இணைப்பு') : L('links', 'இணைப்புகள்')}</p>
    <div class="acts"><button class="btn sm" data-act="list-copy" data-id="${l.id}">${icon('copy')}${L('Copy message', 'செய்தியை நகலெடு')}</button><a class="btn line sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(V.listText(l))}">WhatsApp</a><button class="iconbtn" data-act="list-del" data-id="${l.id}" aria-label="${esc(L('Delete', 'நீக்கு') + ': ' + l.title)}">${icon('trash')}</button></div></article>`;
  V.listText = l => l.title + '\n\n' + pick(l.items).map(r => `${T(r.title)}\n${r.url}`).join('\n\n');
  V.listItems = cls => PD.all.filter(r => r.cls === cls).map(r => `<label class="tick"><input type="checkbox" name="li" value="${r.id}"><span>${esc(T(r.title))}</span></label>`).join('');

  const shared = {
    planner(u, d) {
      const st = u.role === 'student', open = d.plan.filter(p => !p.done).sort(byDate), done = d.plan.filter(p => p.done).sort(byDate).reverse();
      const subs = st ? subjectsOf(u, d).map(s => [s.name[0], T(s.name)]) : null;
      return `${week(d)}<div class="cols"><div>${block(st ? L('To do', 'செய்ய வேண்டியவை') : L('Planned lessons', 'திட்டமிட்ட பாடங்கள்'), open.length ? planList(open) : empty(L('Nothing here yet. Add the first one.', 'இங்கு எதுவும் இல்லை. முதலாவதைச் சேர்க்கவும்.')))}
        ${done.length ? block(L('Done', 'முடிந்தவை'), planList(done)) : ''}</div>
        <form class="form box" data-form="plan"><h2>${st ? L('Add a task or exam', 'பணி அல்லது தேர்வைச் சேர்') : L('Plan a lesson', 'பாடத்தைத் திட்டமிடு')}</h2>
        ${st ? `<label for="p-kind">${L('Type', 'வகை')}<select id="p-kind">${options([['task', L('Study task', 'படிப்புப் பணி')], ['exam', L('Exam', 'தேர்வு')]])}</select></label><label for="p-subject">${L('Subject', 'பாடம்')}<select id="p-subject">${options(subs)}</select></label>`
          : `<label for="p-cls">${L('Class', 'வகுப்பு')}<select id="p-cls">${options((u.classes && u.classes.length ? u.classes : PD.CLASSES.map(c => c.id)).map(k => [k, T(PD.cls(k).name)]))}</select></label><label for="p-subject">${L('Subject', 'பாடம்')}<input id="p-subject" required maxlength="40" value="${esc(u.subject || '')}"></label>`}
        <label for="p-title">${st ? L('What to do', 'என்ன செய்ய வேண்டும்') : L('Lesson or topic', 'பாடம் அல்லது தலைப்பு')}<input id="p-title" required maxlength="90"></label>
        <label for="p-date">${L('Date', 'தேதி')}<input id="p-date" type="date" required value="${App.planDate || Store.inDays(1)}"></label>
        <button class="btn wide">${L('Add', 'சேர்')}</button></form></div>`;
    },
    saved(u, d) {
      const s = pick(d.saved), r = pick(d.recent);
      return `<div class="cols"><div>${block(L('Saved', 'சேமித்தவை'), s.length ? rows(s) : empty(L('Nothing saved. Use the bookmark beside any link.', 'எதுவும் சேமிக்கப்படவில்லை. இணைப்பின் அருகிலுள்ள குறியைப் பயன்படுத்தவும்.')))}</div><div>${block(L('Recently opened', 'சமீபத்தில் திறந்தவை'), r.length ? rows(r) : empty(L('Links you open will show here.', 'நீங்கள் திறக்கும் இணைப்புகள் இங்கே தோன்றும்.')))}</div></div>`;
    },
    lists(u, d) {
      const cls = (u.classes && u.classes[0]) || '10';
      return `<div class="cols"><form class="form box" data-form="list"><h2>${L('New class list', 'புதிய வகுப்புப் பட்டியல்')}</h2><p class="err" id="err" role="alert" hidden></p>
        <label for="l-title">${L('Title', 'தலைப்பு')}<input id="l-title" required maxlength="80" placeholder="${L('Weekend revision, 10th', 'வார இறுதித் திருப்புதல், 10ஆம்')}"></label>
        <label for="l-cls">${L('Class', 'வகுப்பு')}<select id="l-cls" data-act-change="list-cls">${classOptions(cls)}</select></label>
        <fieldset><legend>${L('Links to include', 'சேர்க்க வேண்டிய இணைப்புகள்')}</legend><div class="checks" id="l-items">${V.listItems(cls)}</div></fieldset>
        <button class="btn wide">${L('Save list', 'பட்டியலைச் சேமி')}</button></form>
        <div>${block(L('Your lists', 'உங்கள் பட்டியல்கள்'), d.lists.length ? d.lists.map(listCard).join('') : empty(L('Saved lists show here, ready to send.', 'சேமித்த பட்டியல்கள் இங்கே தோன்றும்.')))}</div></div>`;
    },
    profile(u, d) {
      const st = u.role === 'student', mine = st ? subjectsOf(u, d).map(s => s.id) : [];
      return `<div class="cols"><form class="form box" data-form="profile"><h2>${L('Your details', 'உங்கள் விவரங்கள்')}</h2>
        <label for="f-name">${L('Name', 'பெயர்')}<input id="f-name" required maxlength="60" value="${esc(u.name)}"></label>${V.profileFields(u.role, u)}
        <button class="btn wide">${L('Save changes', 'மாற்றங்களைச் சேமி')}</button></form>
        <div>${st ? `<form class="form box" data-form="subjects"><h2>${L('My subjects', 'என் பாடங்கள்')}</h2><div class="checks">${PD.subjectsFor(u.cls).map(s => `<label class="tick"><input type="checkbox" name="sub" value="${s.id}"${mine.includes(s.id) ? ' checked' : ''}><span>${T(s.name)}</span></label>`).join('')}</div><button class="btn wide">${L('Save subjects', 'பாடங்களைச் சேமி')}</button></form>` : ''}
        ${block(L('Account', 'கணக்கு'), `<p>${u.demo ? L('Demo account', 'மாதிரிக் கணக்கு') : esc(u.email || u.id)}</p><div class="acts"><button class="btn line" data-act="logout">${icon('out')}${L('Log out', 'வெளியேறு')}</button><button class="btn line danger" data-act="delete" data-armed="">${L('Delete account', 'கணக்கை நீக்கு')}</button></div>`)}</div></div>`;
    }
  };
  V.portalHas = (role, sub) => !sub || MENU[role]().some(m => m[0] === sub);
})();
