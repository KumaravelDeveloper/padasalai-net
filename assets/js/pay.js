/* Padasalai Plus: plans, checkout and payment by UPI.

   Payments are CLOSED until both of these are true (see BACKEND.md):
     1. CONFIG.upi holds the UPI ID that should receive the money, and
     2. CONFIG.firebase is filled in, so accounts live on a server.
   A page on GitHub Pages cannot see whether money arrived, so with only the first, people would
   pay and nobody could switch their Plus on. Until then checkout runs as a marked test: no money moves.

   When open, someone pays, types the 12-digit UPI reference, and waits. The owner matches it with the
   bank on the owner's page (#admin). firestore.rules lets nobody else switch Plus on.
   Prices are also in firestore.rules: change both together. */
(function () {
  const { L, esc, icon } = UI, V = window.Views, $ = id => document.getElementById(id);
  const CFG = { upi: (window.CONFIG && CONFIG.upi) || '', payee: 'Padasalai.Net', mail: 'padasalai.net@gmail.com' };
  // [address, months, rupees, name]
  const PLANS = [['m1', 1, 50, ['1 month', '1 மாதம்']], ['m3', 3, 130, ['3 months', '3 மாதங்கள்']], ['m12', 12, 450, ['12 months', '12 மாதங்கள்']]];
  const plan = id => PLANS.find(p => p[0] === id);
  const open = () => !!CFG.upi && !Auth.DEVICE_ONLY;
  const mine = () => (App.user ? Store.get(App.user).plus : null);
  const running = p => !!p && p.state === 'on' && UI.daysTo(p.until) >= 0 && !(p.test && open()); // a test never counts once payments open
  const active = () => running(mine());
  const day = s => new Date(s + 'T00:00').toLocaleDateString(UI.lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
  // Months are added to today, or to the end of a plan that is still running. 31 January + 1 month is 28 February.
  function until(months, from) {
    const p = mine(), end = from !== undefined ? from : running(p) ? p.until : null, d = end && UI.daysTo(end) >= 0 ? new Date(end + 'T00:00') : new Date(), n = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + months); d.setDate(Math.min(n, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  const link = p => `upi://pay?pa=${encodeURIComponent(CFG.upi)}&pn=${encodeURIComponent(CFG.payee)}&am=${p[2]}.00&cu=INR&tn=${encodeURIComponent('Padasalai Plus ' + p[3][0])}`;
  const testNote = () => `<p class="test-note">${icon('clock')}<span>${Auth.DEVICE_ONLY ? L('Payments are not open yet. This checkout is a test and takes no money.', 'கட்டணம் இன்னும் தொடங்கவில்லை. இது ஒரு சோதனை, பணம் எடுக்கப்படாது.') : L('Payments are not open yet.', 'கட்டணம் இன்னும் தொடங்கவில்லை.')}</span></p>`;

  // p.open: the last payment that has not been matched with the bank, waiting or refused.
  const waiting = p => !!(p && p.open && p.open.state === 'waiting');
  const note = o => (o.state === 'waiting' ? `<p class="plus-on">${icon('clock')}<span><b>${L('Checking your payment', 'கட்டணம் சரிபார்க்கப்படுகிறது')}</b>${L(`Reference ${esc(o.ref)}, ₹${o.amount}. We add the months when we find it.`, `எண் ${esc(o.ref)}, ₹${o.amount}. உறுதியானதும் மாதங்கள் சேர்க்கப்படும்.`)}</span></p>`
    : `<p class="test-note">${icon('x')}<span>${L(`We could not find payment ${esc(o.ref)}. Check the number in your UPI app and send it again, or write to ${CFG.mail}.`, `கட்டணம் ${esc(o.ref)} கிடைக்கவில்லை. UPI செயலியில் எண்ணைச் சரிபார்த்து மீண்டும் அனுப்பவும், அல்லது ${CFG.mail}-க்கு எழுதவும்.`)}</span></p>`);
  const status = p => (p.open ? note(p.open) : '') + (running(p) ? `<p class="plus-on">${icon('check')}<span><b>${L('Plus is on', 'பிளஸ் இயக்கத்தில் உள்ளது')}${p.test ? L(' (test)', ' (சோதனை)') : ''}</b>${L(`Until ${day(p.until)}`, `${day(p.until)} வரை`)}</span></p>` : '');

  function plans() {
    const p = mine(), w = { skin: 2 };
    return `<div class="wrap plus"><header class="plus-h"><div><h1 tabindex="-1">${L('Padasalai Plus', 'பாடசாலை பிளஸ்')}</h1><p class="lead">${L('Extras for the game corner, from ₹50 a month. Textbooks, notes, question papers and every game stay free.', 'விளையாட்டு மூலைக்கான கூடுதல் வசதிகள், மாதம் ₹50 முதல். பாடநூல்கள், குறிப்புகள், வினாத்தாள்கள், அனைத்து விளையாட்டுகளும் எப்போதும் இலவசம்.')}</p></div>
      <div class="cast">${Char.svg({ ...w, outfit: 'silk', hair: 'plaits', hat: 'crown', skin: 1 })}${Char.svg({ ...w, outfit: 'astro', hand: 'parrot', skin: 3 })}</div></header>
      ${p ? status(p) : ''}${open() ? '' : testNote()}
      <ul class="plans-p">${PLANS.map(([id, m, r, n], i) => `<li class="plan-p"><h2>${L(...n)}</h2><p class="price">₹${r}</p><p class="per">${m > 1 ? L(`about ₹${Math.round(r / m)} a month`, `மாதம் சுமார் ₹${Math.round(r / m)}`) : L('one payment, no auto-renewal', 'ஒரு முறை மட்டும், தானாகப் புதுப்பிக்காது')}</p><a class="btn${i ? ' line' : ''} wide" href="#plus-${id}">${L(`Choose ${n[0]}`, `${n[1]} தேர்ந்தெடு`)}</a></li>`).join('')}</ul>
      <section class="block box-p"><h2>${L('What Plus adds', 'பிளஸில் கிடைப்பவை')}</h2><ul class="gains">${[[L('Double coins in every game', 'ஒவ்வொரு விளையாட்டிலும் இரட்டை நாணயங்கள்')], [L('Four Plus designs: astronaut suit, silk festival wear, golden crown and pet parrot', 'நான்கு பிளஸ் வடிவமைப்புகள்: விண்வெளி உடை, பட்டு உடை, தங்கக் கிரீடம், செல்லக் கிளி')]].map(x => `<li>${icon('check')}${x}</li>`).join('')}</ul><p class="hint">${L('Under 18? Ask a parent or guardian to pay.', '18 வயதுக்குட்பட்டவரா? பெற்றோர் அல்லது பாதுகாவலரிடம் கட்டணம் செலுத்தச் சொல்லவும்.')}</p></section></div>`;
  }

  function checkout(p) {
    const [, m, r, n] = p, w = mine();
    const pay = open() ? `<h2>${L('Pay by UPI', 'UPI மூலம் செலுத்தவும்')}</h2><div class="qr" id="qr" data-link="${esc(link(p))}"></div>
        <p>${L('Scan with GPay, PhonePe, Paytm, BHIM or any UPI app, or pay to', 'GPay, PhonePe, Paytm, BHIM அல்லது எந்த UPI செயலியிலும் ஸ்கேன் செய்யவும், அல்லது செலுத்தவும்:')} <b>${esc(CFG.upi)}</b></p>
        <a class="btn wide" href="${esc(link(p))}">${L(`Open my UPI app, ₹${r}`, `UPI செயலியைத் திற, ₹${r}`)}</a>
        <form class="form ref" data-form="p-ref" data-plan="${p[0]}" novalidate><p class="err" id="err" role="alert" hidden></p><label for="p-utr">${L('After paying, type the 12-digit UPI reference number', 'செலுத்திய பின் 12 இலக்க UPI குறிப்பு எண்ணை உள்ளிடவும்')}<input id="p-utr" inputmode="numeric" autocomplete="off" maxlength="16"></label><button class="btn line wide">${L('Send reference', 'எண்ணை அனுப்பு')}</button></form>`
      : `<h2>${L('Pay by UPI', 'UPI மூலம் செலுத்தவும்')}</h2>${testNote()}<p>${L('When payments open, a QR code and a button for GPay, PhonePe, Paytm and BHIM will be here.', 'கட்டணம் தொடங்கியதும் QR குறியீடும் GPay, PhonePe, Paytm, BHIM பொத்தானும் இங்கு இருக்கும்.')}</p>${Auth.DEVICE_ONLY ? `<button class="btn wide" data-act="p-test" data-id="${p[0]}">${L('Finish the test, pay nothing', 'சோதனையை முடி, கட்டணம் இல்லை')}</button>` : ''}`;
    return `<div class="wrap plus"><header class="play-h"><a class="btn line sm" href="#plus">${L('Plans', 'திட்டங்கள்')}</a><h1 tabindex="-1">${L('Checkout', 'கட்டணம்')}</h1></header>
      <div class="checkout"><section class="block order"><h2>${L('Your order', 'உங்கள் தேர்வு')}</h2><dl><dt>${L('Padasalai Plus', 'பாடசாலை பிளஸ்')}</dt><dd>${L(...n)}</dd><dt>${L('Runs until', 'முடியும் நாள்')}</dt><dd>${day(until(m))}</dd><dt>${L('Account', 'கணக்கு')}</dt><dd>${esc(App.user.name)}</dd><dt class="sum">${L('Total', 'மொத்தம்')}</dt><dd class="sum">₹${r}</dd></dl><p class="hint">${L('One payment. It does not renew by itself. Under 18? Ask a parent or guardian to pay.', 'ஒரு முறைக் கட்டணம். தானாகப் புதுப்பிக்காது. 18 வயதுக்குட்பட்டவரா? பெற்றோரிடம் செலுத்தச் சொல்லவும்.')}</p></section>
      <section class="block">${open() && waiting(w) ? note(w.open) : (open() && w && w.open ? note(w.open) : '') + pay}</section></div></div>`;
  }
  V.plus = arg => (plan(arg) && App.user ? checkout(plan(arg)) : plans());

  // The QR drawing code is only fetched when a real QR is needed.
  function after() {
    const q = $('qr'); if (!q) return;
    const draw = () => { const c = qrcode(0, 'M'); c.addData(q.dataset.link); c.make(); q.innerHTML = c.createSvgTag({ cellSize: 4, margin: 16, scalable: true, title: { text: 'UPI QR' } }); };
    if (window.qrcode) return draw();
    const s = document.createElement('script'); s.src = 'assets/js/vendor/qrcode.js'; s.onload = draw; s.onerror = () => { q.hidden = true; }; document.head.append(s);
  }
  const ACTS = {
    'p-test'(b) { const p = plan(b.dataset.id); if (!p || !Auth.DEVICE_ONLY) return; const end = until(p[1]); Store.change(App.user, d => { d.plus = { state: 'on', test: true, plan: p[0], amount: 0, until: end }; }); App.go('plus'); App.toast(L('Test finished. Plus is on, nothing was paid.', 'சோதனை முடிந்தது. பிளஸ் இயக்கத்தில், கட்டணம் இல்லை.')); }
  };
  const FORMS = {
    async 'p-ref'(f) {
      const p = plan(f.dataset.plan), ref = $('p-utr').value.replace(/\D/g, ''); if (!p || !open()) return;
      if (ref.length !== 12) return App.fail(L('The UPI reference has 12 digits. Find it in your UPI app under this payment.', 'UPI குறிப்பு எண் 12 இலக்கம். உங்கள் UPI செயலியில் இக்கட்டணத்தின் கீழ் காணலாம்.'), 'p-utr');
      const r = await Cloud.pay(p[0], p[2], ref);
      if (!r.ok) return App.fail(r.code === 'denied' ? L('That reference number has already been sent. Check it in your UPI app.', 'அந்த எண் ஏற்கனவே அனுப்பப்பட்டுள்ளது. UPI செயலியில் சரிபார்க்கவும்.') : App.trouble(r.code), 'p-utr');
      App.redraw(); App.toast(L('Sent. We will match it with our bank.', 'அனுப்பப்பட்டது. வங்கியுடன் சரிபார்ப்போம்.'));
    }
  };
  window.Pay = { CFG, PLANS, plan, active, open, after, until, ACTS, FORMS };
})();
