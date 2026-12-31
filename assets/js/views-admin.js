/* The owner's page (#admin): approve teachers, match payments. Only accounts listed in the admins
   collection can load it; firestore.rules refuses everyone else, whatever this page shows. */
(function () {
  const { L, T, esc, icon } = UI, V = window.Views, $ = id => document.getElementById(id);
  let box = null;
  const ago = t => t.toDate().toLocaleString(UI.lang === 'ta' ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const btn = (act, id, text, cls = '') => `<button class="btn sm ${cls}" data-act="${act}" data-id="${esc(id)}">${text}</button>`;
  const none = t => `<p class="empty">${t}</p>`;
  const teacher = t => `<li class="ask-r"><div><b>${esc(t.name)}</b><small>${esc(t.email)}</small><small>${esc(t.subject || '')}${t.subject ? ', ' : ''}${(t.classes || []).map(c => PD.cls(c)).filter(Boolean).map(c => T(c.short)).join(', ')}</small>
    <span class="for${t.verified ? '' : ' no'}">${t.verified ? L('Email confirmed', 'மின்னஞ்சல் உறுதியானது') : L('Email not confirmed yet', 'மின்னஞ்சல் இன்னும் உறுதியாகவில்லை')}</span></div><div class="acts">${btn('ad-yes', t.id, L('Approve', 'அனுமதி'))}${btn('ad-no', t.id, L('Refuse', 'மறு'), 'line')}</div></li>`;
  const plan = p => { const x = Pay.plan(p.plan); return x ? L(...x[3]) : esc(p.plan); };
  const payment = p => `<li class="ask-r"><div><b class="ref-n">${esc(p.id)}</b><small>₹${esc(p.amount)}, ${plan(p)}</small><small>${esc(p.name)}, ${esc(p.email)}</small><small>${L('Sent', 'அனுப்பியது')} ${ago(p.at)}</small></div>
    <div class="acts">${p.state === 'paid' ? `<span class="for">${L('Paid', 'செலுத்தியது')}</span>` : btn('ad-paid', p.id, p.state === 'refused' ? L('Found it after all', 'இப்போது கிடைத்தது') : L('Money received', 'பணம் வந்தது'), p.state === 'refused' ? 'line' : '') + (p.state === 'refused' ? '' : btn('ad-miss', p.id, L('Not found', 'கிடைக்கவில்லை'), 'line'))}</div></li>`;
  const ul = l => `<ul class="asks">${l.join('')}</ul>`;
  function body() {
    if (!box) return `<p class="empty" role="status">${L('Loading', 'ஏற்றப்படுகிறது')}</p>`;
    if (!box.ok) return `<p class="err" role="alert">${App.trouble(box.code)}</p>`;
    return `<div class="cols"><div><section class="block"><div class="block-h"><h2>${L('Payments to check', 'சரிபார்க்க வேண்டிய கட்டணங்கள்')} (${box.waiting.length})</h2></div>
        <p class="hint">${L('Find the 12-digit reference and the amount in your bank or UPI app before pressing Money received.', '“பணம் வந்தது” அழுத்தும் முன் உங்கள் வங்கி / UPI செயலியில் 12 இலக்க எண்ணையும் தொகையையும் சரிபார்க்கவும்.')}</p>
        ${box.waiting.length ? ul(box.waiting.map(payment)) : none(L('Nothing to check.', 'எதுவும் இல்லை.'))}</section>
      ${box.checked.length ? `<section class="block"><h2>${L('Checked', 'சரிபார்த்தவை')}</h2>${ul(box.checked.map(payment))}</section>` : ''}</div>
      <div><section class="block"><div class="block-h"><h2>${L('Teachers to approve', 'அனுமதிக்க வேண்டிய ஆசிரியர்கள்')} (${box.teachers.length})</h2></div>${box.teachers.length ? ul(box.teachers.map(teacher)) : none(L('No one is waiting.', 'யாரும் காத்திருக்கவில்லை.'))}</section></div></div>`;
  }
  V.admin = () => `<div class="wrap dash"><header class="dash-top play-h"><h1 tabindex="-1">${L('Owner page', 'உரிமையாளர் பக்கம்')}</h1><button class="btn line sm" data-act="ad-load">${L('Refresh', 'புதுப்பி')}</button></header><div id="ad-body">${body()}</div></div>`;
  async function load() { box = await Cloud.inbox(); if ($('ad-body')) $('ad-body').innerHTML = body(); }
  async function run(b, job, msg) { b.closest('.acts').querySelectorAll('button').forEach(x => { x.disabled = true; }); const r = await job; App.toast(r.ok ? msg(r) : App.trouble(r.code)); await load(); const h = $('main').querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
  window.Admin = {
    after(page) { if (page === 'admin') load(); }, reset() { box = null; },
    ACTS: {
      'ad-load': load,
      'ad-yes': b => run(b, Cloud.teacher(b.dataset.id, 'ok'), () => L('Teacher approved', 'ஆசிரியர் அனுமதிக்கப்பட்டார்')), 'ad-no': b => run(b, Cloud.teacher(b.dataset.id, 'refused'), () => L('Teacher refused', 'ஆசிரியர் மறுக்கப்பட்டார்')),
      'ad-paid': b => run(b, Cloud.approve(b.dataset.id), r => L(`Plus is on until ${r.until}`, `பிளஸ் ${r.until} வரை இயக்கத்தில்`)), 'ad-miss': b => run(b, Cloud.refuse(b.dataset.id), () => L('Marked as not found', 'கிடைக்கவில்லை எனக் குறிக்கப்பட்டது'))
    }
  };

  // What the site keeps, in plain words. Linked from sign-up and the footer.
  V.privacy = () => `<section class="head"><div class="wrap head-in"><h1 tabindex="-1">${L('Your information', 'உங்கள் தகவல்')}</h1><p>${L('What Padasalai.Net keeps about you, and how to remove it.', 'பாடசாலை.நெட் உங்களைப் பற்றி எதை வைத்திருக்கிறது, அதை எப்படி நீக்குவது.')}</p></div></section>
    <section class="wrap sec tight"><div class="block prose">${(Auth.DEVICE_ONLY ? [[L('Where it is kept', 'எங்கே உள்ளது'), L('This is a preview. Accounts and everything you save stay in this browser. Nothing is sent to us.', 'இது முன்னோட்டம். கணக்குகளும் நீங்கள் சேமிப்பவையும் இந்த உலாவியிலேயே இருக்கும். எங்களுக்கு எதுவும் அனுப்பப்படாது.')]] : [
      [L('What we keep', 'நாங்கள் வைத்திருப்பவை'), L('Your name, email address, class and medium, or the classes and subject you teach. Your planner, saved links, class lists, coins and character. If you pay for Plus: the plan, amount, date and UPI reference number.', 'உங்கள் பெயர், மின்னஞ்சல், வகுப்பு, பயிற்று மொழி, அல்லது நீங்கள் கற்பிக்கும் வகுப்புகள், பாடம். உங்கள் திட்டம், சேமித்த இணைப்புகள், பட்டியல்கள், நாணயங்கள், கதாபாத்திரம். பிளஸுக்குக் கட்டணம் செலுத்தினால்: திட்டம், தொகை, தேதி, UPI குறிப்பு எண்.')],
      [L('Who can see it', 'யார் பார்க்க முடியும்'), L('Your planner, lists and coins: only you, on this site. Your name, email and payment details: you and the owner of Padasalai.Net. It is stored with Google Firebase. We never see your password.', 'உங்கள் திட்டம், பட்டியல்கள், நாணயங்கள்: இத்தளத்தில் நீங்கள் மட்டும். பெயர், மின்னஞ்சல், கட்டண விவரம்: நீங்களும் தளத்தின் உரிமையாளரும். தகவல்கள் Google Firebase-இல் சேமிக்கப்படுகின்றன. உங்கள் கடவுச்சொல்லை நாங்கள் பார்ப்பதில்லை.')],
      [L('Removing it', 'நீக்குதல்'), L('Open Profile and press Delete account. Everything goes at once, except records of payments, which we keep for our accounts.', 'சுயவிவரத்தைத் திறந்து “கணக்கை நீக்கு” அழுத்தவும். கட்டணப் பதிவுகள் தவிர அனைத்தும் உடனே நீக்கப்படும்.')]
    ]).concat([[L('Under 18', '18 வயதுக்குட்பட்டவர்'), L('Ask your parent or guardian before you make an account or pay.', 'கணக்கு உருவாக்கும் முன்னும் கட்டணம் செலுத்தும் முன்னும் பெற்றோர் அல்லது பாதுகாவலரிடம் கேளுங்கள்.')], [L('Questions', 'கேள்விகள்'), L('Write to <a href="mailto:padasalai.net@gmail.com">padasalai.net@gmail.com</a>.', '<a href="mailto:padasalai.net@gmail.com">padasalai.net@gmail.com</a>-க்கு எழுதவும்.')]]).map(([h, p]) => `<h2>${h}</h2><p>${p}</p>`).join('')}</div></section>`;
})();
