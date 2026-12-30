/* The student and teacher dashboards, shown after login. */
(function () {
  const { L, T, esc, icon, rows, when, daysTo, options, classOptions } = UI;
  const V = window.Views;
  const MENU = {
    student: () => [['', L('Overview', 'கண்ணோட்டம்')], ['planner', L('Study planner', 'படிப்புத் திட்டம்')], ['saved', L('Saved', 'சேமித்தவை')], ['profile', L('Profile', 'சுயவிவரம்')]],
    teacher: () => [['', L('Overview', 'கண்ணோட்டம்')], ['planner', L('Lesson planner', 'பாடத் திட்டம்')], ['lists', L('Class lists', 'வகுப்புப் பட்டியல்கள்')], ['saved', L('Saved', 'சேமித்தவை')], ['profile', L('Profile', 'சுயவிவரம்')]]
  };
  const pick = ids => ids.map(id => PD.byId[id]).filter(Boolean);
  const byDate = (a, b) => a.date.localeCompare(b.date);
  const empty = (t, a) => `<p class="empty">${t}${a ? ` ${a}` : ''}</p>`;
  const block = (title, body, link) => `<section class="block"><div class="block-h"><h2>${title}</h2>${link || ''}</div>${body}</section>`;
  const subjectsOf = (u, d) => {
    const all = PD.subjectsFor(u.cls);
    if (d.subjects) return all.filter(s => d.subjects.includes(s.id));
    return PD.isHS(u.cls) ? all.filter(s => s.stream === 'lang' || s.stream === u.stream) : all;
  };

  function planRow(p) {
    const late = !p.done && daysTo(p.date) < 0;
    return `<li class="plan${p.done ? ' done' : ''}"><label class="tick"><input type="checkbox" data-act="done" data-id="${p.id}"${p.done ? ' checked' : ''}><span><b>${esc(p.title)}</b><small>${p.kind === 'exam' ? L('Exam', 'தேர்வு') + ', ' : ''}${p.cls ? esc(T(PD.cls(p.cls).short)) + ' ' : ''}${esc(p.subject)}</small></span></label>
      <time class="${late ? 'late' : ''}" datetime="${p.date}">${when(p.date)}</time><button class="iconbtn" data-act="plan-del" data-id="${p.id}" aria-label="${esc(L('Delete', 'நீக்கு') + ': ' + p.title)}">${icon('trash')}</button></li>`;
  }
  const planList = l => `<ul class="plans">${l.map(planRow).join('')}</ul>`;

  function frame(role, sub, body) {
    const u = App.user;
    const line = role === 'student'
      ? [T(PD.cls(u.cls).name), u.medium === 'tamil' ? L('Tamil medium', 'தமிழ் வழி') : L('English medium', 'ஆங்கில வழி')]
      : [(u.subject || L('Teacher', 'ஆசிரியர்')), u.classes && u.classes.length ? u.classes.map(c => T(PD.cls(c).short)).join(', ') : ''];
    return `<section class="green dash-top"><div class="wrap"><div><h1 tabindex="-1">${L('Vanakkam', 'வணக்கம்')}, ${esc(u.name)}</h1><p>${line.filter(Boolean).map(esc).join(' · ')}</p></div>
      ${u.demo ? `<p class="demo">${L('Demo account with sample entries', 'மாதிரித் தரவுகள் கொண்ட கணக்கு')}</p>` : ''}</div></section>
      <nav class="tabs dash-tabs" aria-label="${L('Dashboard', 'முகப்புப் பலகை')}"><div class="wrap">${MENU[role]().map(([k, t]) => `<a href="#${role}${k ? '-' + k : ''}"${k === sub ? ' aria-current="true"' : ''}>${t}</a>`).join('')}</div></nav>
      <div class="wrap dash">${body}</div>`;
  }

  V.student = sub => {
    const u = App.user, d = Store.get(u), c = PD.cls(u.cls);
    if (sub) return frame('student', sub, shared[sub](u, d));
    const open = d.plan.filter(p => !p.done).sort(byDate), exam = open.find(p => p.kind === 'exam' && daysTo(p.date) >= 0);
    const subs = subjectsOf(u, d), papers = ['half', 'quarterly', 'public', 'midterm', 'monthly'].map(e => PD.all.find(r => r.cls === u.cls && r.exam === e)).filter(Boolean).slice(0, 4) /* newest of each exam */;
    const comp = PD.COMP.filter(r => r.classes.includes(u.cls)), recent = pick(d.recent).slice(0, 3);
    return frame('student', '', `<div class="cols"><div>
      ${block(L('My subjects', 'என் பாடங்கள்'), `<ul class="subs">${subs.map(s => { const r = PD.byId[`mat-${u.cls}-${s.id}`]; return `<li><a href="${esc(r.url)}" target="_blank" rel="noopener" data-open="${r.id}"><b>${T(s.name)}</b><small>${T([s.name[1], s.name[0]])}</small></a></li>`; }).join('')}</ul>`, `<a href="#student-profile">${L('Change subjects', 'பாடங்களை மாற்று')}</a>`)}
      ${block(L(`${c.short[0]} question papers`, `${c.short[1]} வினாத்தாள்கள்`), rows(papers), `<a href="#papers-${u.cls}">${L('All papers', 'அனைத்தும்')}</a>`)}
      ${block(L('Textbooks and syllabus', 'பாடநூல்கள் & பாடத்திட்டம்'), rows(PD.all.filter(r => r.cls === u.cls && (r.kind === 'book' || r.kind === 'syllabus'))))}
      </div><div>
      <section class="next">${exam ? `<p>${L('Next exam', 'அடுத்த தேர்வு')}</p><p class="count">${daysTo(exam.date) === 0 ? L('Today', 'இன்று') : daysTo(exam.date) + ' ' + (daysTo(exam.date) === 1 ? L('day', 'நாள்') : L('days', 'நாட்கள்'))}</p><p><b>${esc(exam.subject)}</b>, ${esc(exam.title)}</p>` : `<p class="count sm">${L('When is your next exam?', 'அடுத்த தேர்வு எப்போது?')}</p><a class="btn white" href="#student-planner">${L('Add a date', 'தேதியைச் சேர்')}</a>`}</section>
      ${block(L('Up next', 'அடுத்து'), open.length ? planList(open.filter(p => p !== exam).slice(0, 4)) : empty(L('Nothing planned yet.', 'இன்னும் திட்டமிடவில்லை.')), `<a href="#student-planner">${L('Planner', 'திட்டம்')}</a>`)}
      ${recent.length ? block(L('Recently opened', 'சமீபத்தில் திறந்தவை'), rows(recent)) : ''}
      ${comp.length ? block(L('Exams for your class', 'உங்கள் வகுப்புக்கான தேர்வுகள்'), rows(comp)) : ''}</div></div>`);
  };

  V.teacher = sub => {
    const u = App.user, d = Store.get(u);
    if (sub) return frame('teacher', sub, shared[sub](u, d));
    const open = d.plan.filter(p => !p.done).sort(byDate);
    return frame('teacher', '', `<div class="cols"><div>
      ${block(L('Next lessons', 'அடுத்த பாடங்கள்'), open.length ? planList(open.slice(0, 5)) : empty(L('No lessons planned yet.', 'பாடங்கள் திட்டமிடப்படவில்லை.'), `<a href="#teacher-planner">${L('Plan a lesson', 'பாடத்தைத் திட்டமிடு')}</a>`), `<a href="#teacher-planner">${L('Planner', 'திட்டம்')}</a>`)}
      ${block(L('Teaching kit', 'கற்பித்தல் வளங்கள்'), rows(PD.TEACH))}
      </div><div>
      ${block(L('My classes', 'என் வகுப்புகள்'), (u.classes || []).length ? `<ul class="classes mini">${u.classes.map(k => { const c = PD.cls(k); return `<li><b>${c.num}</b><span class="c-links"><a href="#textbooks-${k}">${L('Textbooks', 'பாடநூல்கள்')}</a><a href="#materials-${k}">${L('Materials', 'வளங்கள்')}</a><a href="#papers-${k}">${L('Papers', 'வினாத்தாள்கள்')}</a></span></li>`; }).join('')}</ul>` : empty(L('Add the classes you teach.', 'கற்பிக்கும் வகுப்புகளைச் சேர்க்கவும்.')), `<a href="#teacher-profile">${L('Change', 'மாற்று')}</a>`)}
      ${block(L('Class lists', 'வகுப்புப் பட்டியல்கள்'), d.lists.length ? d.lists.slice(0, 2).map(listCard).join('') : empty(L('Pick links once, then send them to a class.', 'இணைப்புகளைத் தேர்ந்தெடுத்து வகுப்புக்கு அனுப்புங்கள்.')), `<a href="#teacher-lists">${L('New list', 'புதிய பட்டியல்')}</a>`)}
      ${block(L('Recruitment exams', 'பணியமர்வுத் தேர்வுகள்'), rows(PD.COMP.filter(r => r.audience === 'teacher')))}</div></div>`);
  };

  const listCard = l => `<article class="list"><h3>${esc(l.title)}</h3><p>${esc(T(PD.cls(l.cls).name))}, ${l.items.length} ${l.items.length === 1 ? L('link', 'இணைப்பு') : L('links', 'இணைப்புகள்')}</p>
    <div class="acts"><button class="btn sm" data-act="list-copy" data-id="${l.id}">${icon('copy')}${L('Copy message', 'செய்தியை நகலெடு')}</button><a class="btn line sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(V.listText(l))}">WhatsApp</a><button class="iconbtn" data-act="list-del" data-id="${l.id}" aria-label="${esc(L('Delete', 'நீக்கு') + ': ' + l.title)}">${icon('trash')}</button></div></article>`;
  V.listText = l => l.title + '\n\n' + pick(l.items).map(r => `${T(r.title)}\n${r.url}`).join('\n\n');
  V.listItems = cls => PD.all.filter(r => r.cls === cls).map(r => `<label class="tick"><input type="checkbox" name="li" value="${r.id}"><span>${esc(T(r.title))}</span></label>`).join('');

  const shared = {
    planner(u, d) {
      const st = u.role === 'student', open = d.plan.filter(p => !p.done).sort(byDate), done = d.plan.filter(p => p.done).sort(byDate).reverse();
      const subs = st ? subjectsOf(u, d).map(s => [s.name[0], T(s.name)]) : null;
      return `<div class="cols"><div>${block(st ? L('To do', 'செய்ய வேண்டியவை') : L('Planned lessons', 'திட்டமிட்ட பாடங்கள்'), open.length ? planList(open) : empty(L('Nothing here yet. Add the first one.', 'இங்கு எதுவும் இல்லை. முதலாவதைச் சேர்க்கவும்.')))}
        ${done.length ? block(L('Done', 'முடிந்தவை'), planList(done)) : ''}</div>
        <form class="form box" data-form="plan"><h2>${st ? L('Add a task or exam', 'பணி அல்லது தேர்வைச் சேர்') : L('Plan a lesson', 'பாடத்தைத் திட்டமிடு')}</h2>
        ${st ? `<label for="p-kind">${L('Type', 'வகை')}<select id="p-kind">${options([['task', L('Study task', 'படிப்புப் பணி')], ['exam', L('Exam', 'தேர்வு')]])}</select></label><label for="p-subject">${L('Subject', 'பாடம்')}<select id="p-subject">${options(subs)}</select></label>`
          : `<label for="p-cls">${L('Class', 'வகுப்பு')}<select id="p-cls">${options((u.classes && u.classes.length ? u.classes : PD.CLASSES.map(c => c.id)).map(k => [k, T(PD.cls(k).name)]))}</select></label><label for="p-subject">${L('Subject', 'பாடம்')}<input id="p-subject" required maxlength="40" value="${esc(u.subject || '')}"></label>`}
        <label for="p-title">${st ? L('What to do', 'என்ன செய்ய வேண்டும்') : L('Lesson or topic', 'பாடம் அல்லது தலைப்பு')}<input id="p-title" required maxlength="90"></label>
        <label for="p-date">${L('Date', 'தேதி')}<input id="p-date" type="date" required value="${Store.inDays(1)}"></label>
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
        ${block(L('Account', 'கணக்கு'), `<p>${u.demo ? L('Demo account', 'மாதிரிக் கணக்கு') : esc(u.id)}</p><div class="acts"><button class="btn line" data-act="logout">${icon('out')}${L('Log out', 'வெளியேறு')}</button><button class="btn line danger" data-act="delete" data-armed="">${L('Delete account', 'கணக்கை நீக்கு')}</button></div>`)}</div></div>`;
    }
  };
  V.portalHas = (role, sub) => !sub || MENU[role]().some(m => m[0] === sub);
})();
