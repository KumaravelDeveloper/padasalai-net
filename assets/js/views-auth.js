/* Log in, create account and forgot password. One layout, two roles. */
(function () {
  const { L, T, esc, icon, mark, options, classOptions } = UI;
  const V = window.Views;
  const word = r => (r === 'student' ? L('Student', 'மாணவர்') : L('Teacher', 'ஆசிரியர்'));

  const GAIN = {
    student: () => [L('Your class and subjects open first', 'உங்கள் வகுப்பும் பாடங்களும் முதலில்'), L('Save papers and find them again', 'வினாத்தாள்களைச் சேமித்து மீண்டும் காணலாம்'), L('Keep exam dates and study tasks', 'தேர்வுத் தேதிகள், படிப்புப் பணிகள்')],
    teacher: () => [L('Plan lessons for each class you teach', 'கற்பிக்கும் ஒவ்வொரு வகுப்புக்கும் பாடத் திட்டம்'), L('Build link lists and send them to a class', 'இணைப்புப் பட்டியல் உருவாக்கி வகுப்புக்கு அனுப்பலாம்'), L('Lesson plans, syllabus and tests together', 'பாடத்திட்டம், வரைவுகள், தேர்வுகள் ஒரே இடத்தில்')]
  };

  const shell = (role, mode, inner) => `<section class="auth auth-${role}">
    <aside class="auth-art">${mark(role)}<ul>${GAIN[role]().map(g => `<li>${icon('check')}${g}</li>`).join('')}</ul></aside>
    <div class="auth-main"><div class="auth-box">
      <nav class="roles" aria-label="${L('Choose who is logging in', 'யார் உள்நுழைகிறீர்கள்')}">${['student', 'teacher'].map(r => `<a href="#${mode}-${r}"${r === role ? ' aria-current="true"' : ''}>${word(r)}</a>`).join('')}</nav>
      ${inner}</div></div></section>`;

  const field = (id, label, attrs, hint) => `<label for="${id}">${label}<input id="${id}" ${attrs}${hint ? ` aria-describedby="${id}-h"` : ''}></label>${hint ? `<p class="hint" id="${id}-h">${hint}</p>` : ''}`;
  const loginField = () => field('f-login', L('Email or mobile number', 'மின்னஞ்சல் அல்லது கைபேசி எண்'), 'name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required');
  const passField = (isNew) => `<label for="f-pass">${L('Password', 'கடவுச்சொல்')}</label><div class="pass"><input id="f-pass" name="password" type="password" autocomplete="${isNew ? 'new-password' : 'current-password'}" required ${isNew ? 'minlength="8" aria-describedby="f-pass-h"' : ''}>
    <button type="button" data-act="peek" aria-pressed="false" aria-label="${L('Show password', 'கடவுச்சொல்லைக் காட்டு')}">${icon('eye')}</button></div>
    ${isNew ? `<p class="hint" id="f-pass-h">${L('At least 8 characters. Three unrelated words work well.', 'குறைந்தது 8 எழுத்துகள். தொடர்பில்லாத மூன்று சொற்கள் நல்லது.')}</p>` : ''}<p class="hint caps" id="caps" hidden>${L('Caps Lock is on', 'Caps Lock இயக்கத்தில் உள்ளது')}</p>`;
  const stay = () => `<label class="tick"><input type="checkbox" id="f-stay"><span>${L('Keep me logged in on this device', 'இந்தச் சாதனத்தில் உள்நுழைந்தே இருக்கவும்')}</span></label>`;
  const deviceNote = () => (Auth.DEVICE_ONLY ? `<div class="note"><p>${L('Preview: accounts are kept in this browser only, not on a server. Don’t use a password you use elsewhere.', 'முன்னோட்டம்: கணக்குகள் இந்த உலாவியில் மட்டுமே இருக்கும், சேவையகத்தில் அல்ல. வேறு இடத்தில் பயன்படுத்தும் கடவுச்சொல்லைப் பயன்படுத்த வேண்டாம்.')}</p></div>` : '');

  V.login = role => shell(role, 'login', `
    <h1 tabindex="-1">${role === 'student' ? L('Student login', 'மாணவர் உள்நுழைவு') : L('Teacher login', 'ஆசிரியர் உள்நுழைவு')}</h1>
    ${App.next ? `<p class="why">${L('Log in to open that page.', 'அந்தப் பக்கத்தைத் திறக்க உள்நுழைக.')}</p>` : ''}
    <form class="form" data-form="login" data-role="${role}" novalidate><p class="err" id="err" role="alert" hidden></p>
      ${loginField()}${passField(false)}
      <div class="split">${stay()}<a href="#reset-${role}">${L('Forgot password?', 'கடவுச்சொல் மறந்ததா?')}</a></div>
      <button class="btn wide">${L('Log in', 'உள்நுழைக')}</button></form>
    <p class="alt">${L('New here?', 'புதியவரா?')} <a href="#register-${role}">${role === 'student' ? L('Create a student account', 'மாணவர் கணக்கை உருவாக்கு') : L('Create a teacher account', 'ஆசிரியர் கணக்கை உருவாக்கு')}</a></p>
    ${Auth.DEVICE_ONLY ? `<button class="btn line wide" data-act="demo" data-role="${role}">${role === 'student' ? L('Look around with a demo student', 'மாதிரி மாணவர் கணக்கில் பார்க்க') : L('Look around with a demo teacher', 'மாதிரி ஆசிரியர் கணக்கில் பார்க்க')}</button>` : ''}${deviceNote()}`);

  V.register = role => shell(role, 'register', `
    <h1 tabindex="-1">${role === 'student' ? L('Create a student account', 'மாணவர் கணக்கு') : L('Create a teacher account', 'ஆசிரியர் கணக்கு')}</h1>
    <form class="form" data-form="register" data-role="${role}" novalidate><p class="err" id="err" role="alert" hidden></p>
      ${field('f-name', L('Name', 'பெயர்'), 'autocomplete="name" required maxlength="60"')}
      ${loginField()}
      ${profileFields(role)}
      ${passField(true)}${stay()}
      <button class="btn wide">${L('Create account', 'கணக்கை உருவாக்கு')}</button></form>
    <p class="alt">${L('Already have an account?', 'ஏற்கனவே கணக்கு உள்ளதா?')} <a href="#login-${role}">${L('Log in', 'உள்நுழைக')}</a></p>${deviceNote()}`);

  const profileFields = V.profileFields = (role, u = {}) => role === 'student' ? `
      <div class="pair"><label for="f-cls">${L('Class', 'வகுப்பு')}<select id="f-cls" data-act-change="cls">${classOptions(u.cls || App.cls)}</select></label>
      <label for="f-medium">${L('Medium', 'பயிற்று மொழி')}<select id="f-medium">${options([['tamil', L('Tamil', 'தமிழ்')], ['english', L('English', 'ஆங்கிலம்')]], u.medium)}</select></label></div>
      <label for="f-stream" id="stream-row"${PD.isHS(u.cls || App.cls) ? '' : ' hidden'}>${L('Group', 'பிரிவு')}<select id="f-stream">${options(Object.entries(PD.STREAMS).map(([k, v]) => [k, T(v)]), u.stream)}</select></label>` : `
      <fieldset><legend>${L('Classes you teach', 'கற்பிக்கும் வகுப்புகள்')}</legend><div class="picks" id="f-classes">${PD.CLASSES.map(c => `<label class="pick"><input type="checkbox" id="fc-${c.id}" value="${c.id}"${(u.classes || []).includes(c.id) ? ' checked' : ''}><span aria-hidden="true">${c.num}</span><span class="sr">${T(c.name)}</span></label>`).join('')}</div></fieldset>
      ${field('f-subject', L('Main subject', 'முதன்மைப் பாடம்'), `list="subjects" maxlength="40" value="${esc(u.subject || '')}"`)}
      <datalist id="subjects">${[...new Set(['12', '10', 'primary'].flatMap(c => PD.subjectsFor(c).map(s => T(s.name))))].map(s => `<option value="${esc(s)}">`).join('')}</datalist>`;

  V.reset = role => shell(role, 'reset', `
    <h1 tabindex="-1">${L('Reset your password', 'கடவுச்சொல்லை மீட்டமை')}</h1>
    <form class="form" data-form="reset" data-role="${role}" novalidate><p class="err" id="err" role="alert" hidden></p>
      ${loginField()}<button class="btn wide">${L('Send reset link', 'மீட்டமைப்பு இணைப்பை அனுப்பு')}</button></form>
    <p class="alt"><a href="#login-${role}">${L('Back to log in', 'உள்நுழைவுக்குத் திரும்பு')}</a></p>`);
})();
