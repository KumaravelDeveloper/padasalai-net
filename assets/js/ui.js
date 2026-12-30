/* Shared helpers: language, escaping, icons, the brand mark and the resource row. */
(function () {
  let lang = 'en';
  try { lang = localStorage.getItem('padasalai.lang') || JSON.parse(localStorage.getItem('padasalai-site-v3') || '{}').lang || 'en'; } catch (e) {}
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (en, ta) => (lang === 'ta' ? ta : en);
  const T = pair => L(pair[0], pair[1]);

  const PATHS = {
    arrow: '<path d="M7 17 17 7M8 7h9v9"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', save: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', check: '<path d="m4 12 5 5L20 6"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', out: '<path d="M10 4H4v16h6M15 8l4 4-4 4M19 12H9"/>', home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>', cal: '<path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-6 15-6 16 0"/>',
    book: '<path d="M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14"/>', note: '<path d="M5 3h14v18H5zM9 8h6M9 12h6M9 16h3"/>', paper: '<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 14l2 2 4-4"/>', trophy: '<path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 15v5M8 20h8"/>',
    kit: '<path d="M3 4h18v11H3zM8 20l2-5M16 20l-2-5M7 8h6M7 11h4"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>', mail: '<path d="M3 6h18v13H3zM3 7l9 7 9-7"/>', bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    game: '<path d="M7 7h10a5 5 0 0 1 5 6l-1 4a2.5 2.5 0 0 1-4.5 1L15 16H9l-1.5 2A2.5 2.5 0 0 1 3 17l-1-4a5 5 0 0 1 5-6zM8 10v4M6 12h4M16 11h.01M18 13h.01"/>', shirt: '<path d="M8 4 3 7l2 5 2-1v9h10v-9l2 1 2-5-5-3a4 4 0 0 1-8 0z"/>', star: '<path d="m12 3 2.7 5.9 6.3.7-4.7 4.3 1.3 6.3L12 17l-5.6 3.2 1.3-6.3L3 9.6l6.3-.7z"/>',
    pen: '<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>', link: '<path d="M4 7h5l6 10h5M4 17h5l1.5-2.5M13.5 9.5 15 7h5"/>',
    moon: '<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>', grid: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', plus: '<path d="M12 5v14M5 12h14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18"/>', play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>'
  };
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2">${PATHS[n]}</svg>`;

  // The Padasalai mark redrawn flat: the large figure (teacher) lifts the small one (student).
  const mark = lit => `<svg class="mark ${lit ? 'lit-' + lit : ''}" viewBox="0 0 320 400" preserveAspectRatio="xMidYMin meet" aria-hidden="true">
    <g class="m-teacher"><path d="M82 212a78 78 0 0 0 156 0V136M160 288V1600" fill="none" stroke-width="30"/><circle cx="160" cy="200" r="42"/></g>
    <g class="m-student"><path d="M184 80a54 54 0 0 0 108 0" fill="none" stroke-width="24"/><circle cx="238" cy="66" r="29"/></g></svg>`;

  const host = u => { try { return new URL(u).host.replace(/^www\./, ''); } catch (e) { return ''; } };
  const isSaved = id => Store.get(App.user).saved.includes(id);
  const saveBtn = r => {
    const on = isSaved(r.id);
    return `<button class="save" data-act="save" data-id="${r.id}" aria-pressed="${on}" aria-label="${esc(L('Save', 'சேமி') + ': ' + T(r.title))}">${icon('save')}</button>`;
  };
  // The square in front of a link: the first Tamil letter for a subject, an icon for anything else.
  const letter = name => name[1].match(/^\P{M}\p{M}*/u)[0];
  const KIND_ICON = { book: 'book', syllabus: 'list', material: 'note', paper: 'paper', teach: 'kit', comp: 'trophy', term: 'cal' };
  const letterTile = s => `<span class="tile letter" lang="ta" aria-hidden="true">${letter(s.name)}</span>`;
  const tile = r => (r.subject ? letterTile(PD.subjectsFor(r.cls).find(s => s.id === r.subject)) : `<span class="tile" aria-hidden="true">${icon(KIND_ICON[r.kind])}</span>`);
  // One link, used everywhere. It is a real link, so it can be copied or opened in a new tab.
  const row = (r, o = {}) => `<li class="row"><a href="${esc(r.url)}" target="_blank" rel="noopener" data-open="${r.id}">${tile(r)}
      <span class="row-b"><span class="row-t">${esc(o.title || T(r.title))}${o.tag ? `<b class="tag">${esc(o.tag)}</b>` : ''}</span>
      <span class="row-n">${esc(o.note || T(r.note))}</span></span>${icon('arrow')}</a>${saveBtn(r)}</li>`;
  const rows = (list, o) => `<ul class="rows">${list.map(r => row(r, o)).join('')}</ul>`;

  const fmtDate = s => {
    const d = new Date(s + 'T00:00');
    return d.toLocaleDateString(lang === 'ta' ? 'ta-IN' : 'en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  };
  const daysTo = s => { const t = new Date(); t.setHours(0, 0, 0, 0); return Math.round((new Date(s + 'T00:00') - t) / 864e5); };
  const when = s => {
    const n = daysTo(s);
    return n < 0 ? L(`${-n} ${n === -1 ? 'day' : 'days'} late`, `${-n} நாள் தாமதம்`) : n === 0 ? L('Today', 'இன்று') : n === 1 ? L('Tomorrow', 'நாளை') : fmtDate(s);
  };
  const options = (list, sel) => list.map(([v, t]) => `<option value="${esc(v)}"${v === sel ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const classOptions = sel => options(PD.CLASSES.map(c => [c.id, T(c.name)]), sel);

  window.UI = {
    get lang() { return lang; },
    set lang(v) { lang = v; try { localStorage.setItem('padasalai.lang', v); } catch (e) {} },
    get dark() { return document.documentElement.dataset.theme === 'dark'; },
    set dark(on) { if (on) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme; try { localStorage.setItem('padasalai.theme', on ? 'dark' : 'light'); } catch (e) {} },
    tile, letterTile, L, T, esc, icon, mark, host, row, rows, isSaved, saveBtn, when, daysTo, fmtDate, options, classOptions
  };
})();
