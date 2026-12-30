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
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', out: '<path d="M10 4H4v16h6M15 8l4 4-4 4M19 12H9"/>', play: '<path d="M7 4v16l13-8z" fill="currentColor"/>', copy: '<path d="M9 9h11v11H9zM5 15H4V4h11v1"/>'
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
  // One link, used everywhere. It is a real link, so it can be copied or opened in a new tab.
  const row = (r, o = {}) => `<li class="row"><a href="${esc(r.url)}" target="_blank" rel="noopener" data-open="${r.id}">
      <span class="row-t">${esc(o.title || T(r.title))}${o.tag ? `<b class="tag">${esc(o.tag)}</b>` : ''}</span>
      <span class="row-n">${esc(o.note || T(r.note))}</span>${icon('arrow')}</a>${saveBtn(r)}</li>`;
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
    L, T, esc, icon, mark, host, row, rows, isSaved, saveBtn, when, daysTo, fmtDate, options, classOptions
  };
})();
