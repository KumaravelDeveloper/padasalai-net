/* The player's character: a paper doll drawn in SVG. Coins buy designs; Plus designs come with Padasalai Plus. */
(function () {
  const C = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
  const D = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
  const S = (d, s, w, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
  const EDGE = 'stroke="#b9c8bd" stroke-width="2"', GOLD = '#f2b632';

  const body = (c, e = '') => S('M74 143L63 167', c, 23) + S('M126 143L137 167', c, 23) + D('M69 136Q100 122 131 136L137 213H63Z', c, e);
  const shorts = c => D('M63 206H137L135 242H105L100 226 95 242H65Z', c);
  const pants = c => D('M63 206H137L132 271H107L100 228 93 271H68Z', c);
  const veshti = (c, b) => D('M63 206H137L139 268H61Z', c, EDGE) + S('M63 262H137', b, 5) + S('M112 210L118 262', b, 4);
  const skirt = (c, b) => D('M65 204H135L156 268H44Z', c) + S('M47 261H153', b, 7) + S('M82 212L74 254M100 212V254M118 212L126 254', 'rgba(0,0,0,.13)', 3);
  const star = (x, y, r, f) => D('M' + Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (i / 5 - 0.5), k = i % 2 ? r * 0.45 : r; return (x + k * Math.cos(a)).toFixed(1) + ' ' + (y + k * Math.sin(a)).toFixed(1); }).join('L') + 'Z', f);

  const cap = h => D('M54 82Q48 28 100 28Q152 28 146 82Q142 60 124 55Q98 64 76 54Q60 60 54 82Z', h);
  // [id, English, Tamil, price in coins (0 free, 'plus'), draw(colour) => layers]
  const PARTS = {
    outfit: [
      ['uniform', 'School uniform', 'பள்ளிச் சீருடை', 0, () => ({ low: shorts('#2f5d8c'), top: body('#fff', EDGE) + D('M95 130h10l4 42-9 12-9-12z', '#37a35a') + S('M112 160h14', '#b9c8bd', 3) })],
      ['tee', 'Orange T-shirt', 'ஆரஞ்சு டி-ஷர்ட்', 0, () => ({ low: shorts('#3b7ea1'), top: body('#ff9d4d') + star(100, 172, 17, '#fff') })],
      ['cricket', 'Cricket kit', 'கிரிக்கெட் உடை', 80, () => ({ low: pants('#2c6fd6'), top: body('#2c6fd6') + S('M72 200H128', '#ff9d4d', 6) + '<text x="100" y="186" text-anchor="middle" font-size="36" font-weight="800" font-family="Archivo,sans-serif" fill="#fff">7</text>' })],
      ['veshti', 'Shirt and veshti', 'சட்டை & வேட்டி', 120, () => ({ low: veshti('#fffdf5', '#37a35a'), top: body('#cdebd3') + S('M100 130V210', '#7dbb8b', 2) + C(100, 152, 2.5, '#37a35a') + C(100, 172, 2.5, '#37a35a') + C(100, 192, 2.5, '#37a35a') })],
      ['pavadai', 'Pavadai sattai', 'பாவாடை சட்டை', 120, () => ({ low: skirt('#1f9d76', GOLD), top: body('#d6336c') + S('M66 204H134', GOLD, 7) + S('M55 170L70 176M145 170L130 176', GOLD, 4) })],
      ['kurta', 'Festival kurta', 'விழாக் குர்தா', 140, () => ({ low: pants('#fffdf5'), top: body('#e8a317') + D('M66 200H134L139 238H61Z', '#e8a317') + S('M100 130V176', '#fff', 5) + S('M62 233H138', '#fff', 4) })],
      ['lab', 'Science lab coat', 'ஆய்வகக் கோட்', 160, () => ({ low: pants('#51617a'), top: body('#fff', EDGE) + D('M66 200H134L140 240H60Z', '#fff', EDGE) + D('M86 129L100 166 114 129Q100 124 86 129Z', '#5bb8d6') + S('M100 166V238', '#b9c8bd', 2) + D('M112 182h16v15h-16z', '#e3efe6', EDGE) })],
      ['hero', 'Superhero suit', 'சூப்பர் ஹீரோ உடை', 250, () => ({ back: D('M76 132L34 256Q100 238 166 256L124 132Z', '#e0452f'), low: pants('#6a4bd1') + shorts('#e0452f'), top: body('#6a4bd1') + star(100, 168, 21, GOLD) })],
      ['astro', 'Astronaut suit', 'விண்வெளி உடை', 'plus', () => ({ low: pants('#e9eff3'), top: body('#e9eff3', EDGE) + D('M80 156h40v28H80z', '#51617a') + C(90, 166, 4, '#e0452f') + C(102, 166, 4, GOLD) + C(114, 166, 4, '#37a35a') + S('M66 204H134', '#ff9d4d', 6), over: C(100, 78, 59, 'rgba(200,236,255,.12)', 'stroke="#e9eff3" stroke-width="8"') })],
      ['silk', 'Silk festival wear', 'பட்டுத் திருவிழா உடை', 'plus', () => ({ low: veshti('#fff6d9', GOLD) + S('M62 250H138', GOLD, 5), top: body('#9c2346') + S('M80 128L122 206', GOLD, 9) + S('M55 170L70 176M145 170L130 176', GOLD, 5) })]
    ],
    hair: [
      ['short', 'Short', 'குட்டை', 0, h => ({ hair: cap(h) })],
      ['curly', 'Curly', 'சுருள்', 0, h => ({ hair: [[60, 66, 16], [66, 46, 18], [84, 34, 19], [104, 31, 20], [124, 38, 18], [138, 54, 17], [142, 70, 13]].map(p => C(...p, h)).join('') })],
      ['plaits', 'Two plaits', 'இரட்டைப் பின்னல்', 0, h => ({ back: [58, 142].map(x => [104, 122, 140, 157].map((y, i) => C(x + (x < 100 ? -4 : 4), y, 11 - i, h)).join('') + C(x + (x < 100 ? -4 : 4), 168, 6, '#e0452f')).join(''), hair: cap(h) + S('M100 30V54', 'rgba(255,255,255,.35)', 2) })],
      ['long', 'Long', 'நீளம்', 50, h => ({ back: D('M52 74Q44 150 58 178H142Q156 150 148 74Z', h), hair: cap(h) })],
      ['spiky', 'Spiky', 'கூர்முனை', 50, h => ({ hair: D('M54 80L50 48 66 54 64 28 84 40 92 14 106 36 122 16 126 40 146 30 138 54 152 56 146 80Q140 60 122 56 98 64 76 54 60 62 54 80Z', h) })],
      ['bun', 'Bun with jasmine', 'கொண்டையும் மல்லிகையும்', 60, h => ({ back: C(100, 26, 21, h), hair: cap(h) + [[80, 32], [87, 38], [96, 41], [105, 41], [114, 38], [121, 32]].map(p => C(...p, 5, '#fffdf0', 'stroke="#cfd9c4"')).join('') })]
    ],
    hat: [
      ['none', 'Nothing', 'எதுவுமில்லை', 0, () => ({})],
      ['cap', 'Cap', 'தொப்பி', 60, () => ({ hat: D('M54 60Q56 22 100 22Q144 22 146 60Z', '#37a35a') + D('M118 54Q160 50 176 64Q150 70 118 64Z', '#2b8a49') + C(100, 23, 5, '#fff') })],
      ['turban', 'Mundasu', 'முண்டாசு', 90, () => ({ hat: D('M50 62Q44 18 100 16Q156 18 150 62Q100 44 50 62Z', '#fff', EDGE) + S('M56 52Q100 26 146 50M66 34Q106 24 138 60', '#e0452f', 4) })],
      ['phones', 'Headphones', 'ஹெட்போன்', 110, () => ({ hat: S('M54 78Q54 22 100 22T146 78', '#51617a', 8) + S('M54 76V94M146 76V94', '#ff9d4d', 17) })],
      ['grad', 'Graduation cap', 'பட்டமளிப்புத் தொப்பி', 200, () => ({ hat: D('M64 40V58Q100 70 136 58V40Z', '#26374d') + D('M100 12L168 36 100 60 32 36Z', '#34496a') + S('M100 36L150 44V68', GOLD, 4) + C(150, 72, 6, GOLD) })],
      ['crown', 'Golden crown', 'தங்கக் கிரீடம்', 'plus', () => ({ hat: D('M58 56L52 16 78 34 100 8 122 34 148 16 142 56Q100 46 58 56Z', GOLD) + C(100, 38, 6, '#e0452f') + C(74, 42, 4, '#37a35a') + C(126, 42, 4, '#37a35a') })]
    ],
    face: [
      ['none', 'Nothing', 'எதுவுமில்லை', 0, () => ({})],
      ['glasses', 'Glasses', 'கண்ணாடி', 40, () => ({ face: ['82', '118'].map(x => C(x, 82, 14, 'rgba(255,255,255,.35)', 'stroke="#26374d" stroke-width="4"')).join('') + S('M96 81h8', '#26374d', 4) })],
      ['shades', 'Sunglasses', 'குளிர்க் கண்ணாடி', 80, () => ({ face: D('M64 72H98V84Q96 96 82 96T64 82ZM102 72H136V82Q132 96 118 96T102 84Z', '#26374d') + S('M96 75h8', '#26374d', 5) })]
    ],
    hand: [
      ['none', 'Nothing', 'எதுவுமில்லை', 0, () => ({})],
      ['book', 'Book', 'புத்தகம்', 40, () => ({ hand: `<g transform="rotate(12 156 196)">${D('M138 176h36v42h-36z', '#37a35a')}${D('M143 180h31v34h-31z', '#fff')}${S('M149 190h18M149 198h18', '#b9c8bd', 3)}</g>` })],
      ['kite', 'Kite', 'பட்டம்', 70, () => ({ hand: S('M152 196Q190 150 168 96', '#6b7d70', 2) + D('M168 34L194 68 168 104 142 68Z', '#ff9d4d') + D('M168 34V104L142 68Z', '#e0452f') })],
      ['bat', 'Cricket bat', 'கிரிக்கெட் மட்டை', 90, () => ({ hand: `<g transform="rotate(14 154 196)">${S('M154 188V214', '#51617a', 8)}${D('M144 212h20v58q-10 8-20 0z', '#e6bd7a', 'stroke="#b88a43" stroke-width="2"')}</g>` })],
      ['stick', 'Silambam stick', 'சிலம்பம் கம்பு', 110, () => ({ hand: S('M176 92L132 288', '#b88a43', 7) + S('M174 102L172 112M138 262L136 272', '#e0452f', 8) })],
      ['trophy', 'Trophy', 'கோப்பை', 240, () => ({ hand: D('M136 152h36v14q0 20-18 22-18-2-18-22z', GOLD) + S('M136 158q-10 2-6 14 4 6 10 6M172 158q10 2 6 14-4 6-10 6', GOLD, 4) + D('M150 186h8v10h10v8h-28v-8h10z', '#d99a1c') })],
      ['parrot', 'Pet parrot', 'செல்லக் கிளி', 'plus', () => ({ hand: D('M150 194Q134 158 158 146 184 146 178 178 176 196 160 226 158 208 150 194Z', '#4cbf5b') + D('M158 172Q176 166 172 194 162 204 156 192Z', '#2b8a49') + C(160, 158, 3.5, '#26374d') + D('M150 156Q138 158 146 170 150 166 152 164Z', '#e0452f') })]
    ]
  };
  const SKIN = ['#f3cfa8', '#dba877', '#b97f50', '#8f5a36', '#6a4028'], HAIR = ['#1f1a17', '#4a2d1c', '#8a4b22', '#6a4bd1'];
  const SLOTS = [['outfit', 'Clothes', 'உடை'], ['hair', 'Hair', 'முடி'], ['hat', 'Hat', 'தலையணி'], ['face', 'Glasses', 'கண்ணாடி'], ['hand', 'In hand', 'கையில்']];
  const FIRST = { outfit: 'uniform', hair: 'short', hat: 'none', face: 'none', hand: 'none', skin: 2, tint: 0 };
  const VIEW = { all: '0 0 200 296', head: '36 4 128 128', outfit: '22 116 156 172', hair: '30 0 140 180', hat: '24 0 156 136', face: '40 24 120 120', hand: '34 26 164 266' };
  const item = (slot, id) => PARTS[slot].find(p => p[0] === id) || PARTS[slot][0];

  function svg(wear, view = 'all') {
    const w = { ...FIRST, ...wear }, skin = SKIN[w.skin] || SKIN[2], h = HAIR[w.tint] || HAIR[0], L = {};
    for (const [slot] of SLOTS) for (const [k, v] of Object.entries(item(slot, w[slot])[4](h))) L[k] = (L[k] || '') + v;
    const g = k => L[k] || '';
    return `<svg class="char" viewBox="${VIEW[view]}" aria-hidden="true">${g('back')}<g class="legs">${S('M84 208V272', skin, 17)}${S('M116 208V272', skin, 17)}${S('M80 282H86M114 282H120', '#3d4a42', 15)}</g>${g('low')}
      ${S('M74 143L53 194', skin, 15)}${S('M126 143L149 192', skin, 15)}${D('M89 112h22v24q-11 8-22 0z', skin)}${g('top')}
      ${C(55, 84, 8, skin)}${C(145, 84, 8, skin)}${C(100, 78, 45, skin)}${C(82, 82, 5, '#26241f')}${C(118, 82, 5, '#26241f')}${S('M88 99Q100 110 112 99', '#26241f', 4)}${C(70, 96, 6, '#ff7a59', 'opacity=".3"')}${C(130, 96, 6, '#ff7a59', 'opacity=".3"')}
      ${g('hair')}${g('hat')}${g('face')}${view === 'outfit' ? '' : g('over')}${g('hand')}${g('hand') ? C(150, 194, 8, skin) : ''}</svg>`;
  }
  window.Char = { svg, PARTS, SLOTS, SKIN, HAIR, FIRST, item };
})();
