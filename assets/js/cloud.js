/* The backend: accounts and saved data on Firebase. Does nothing until CONFIG.firebase is filled in.
   It swaps the device-only methods of Auth and Store for ones that use the server, with the same names
   and results, so the pages do not care which is in use. What people may do is decided by firestore.rules. */
(function () {
  const conf = window.CONFIG && CONFIG.firebase; if (!conf) return;
  const { L } = UI, HINT = 'padasalai.session', WEEK = 7 * 864e5, FIELDS = ['saved', 'recent', 'plan', 'lists', 'subjects', 'game'];
  const CAP = { saved: 300, recent: 30, plan: 400, lists: 100 };
  const read = (s, k) => { try { return JSON.parse(s.getItem(k)); } catch (e) { return null; } };
  const write = (s, k, v) => { try { v === null ? s.removeItem(k) : s.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const hint = () => { const h = read(sessionStorage, HINT) || read(localStorage, HINT); return h && h.cloud && !(h.until && h.until < Date.now()) ? h : null; };
  // Saved copy for slow or missing internet. It goes when the person logs out, and with the tab unless they chose to stay signed in.
  const box = () => (read(localStorage, HINT) ? localStorage : sessionStorage), boxKey = id => 'padasalai.cloud.' + id;

  let auth, db, user = null, data = null, dirty = new Set(), touched = new Set(), pulled = 0, timer, busy = false; // busy: a log in is running, so the listener stays quiet
  const ref = (c, id) => FB.doc(db, c, id);
  const keep = () => { if (user) write(box(), boxKey(user.id), { user, data, dirty: [...dirty] }); };
  const code = e => {
    const c = String((e && e.code) || '').replace(/^\w+\//, '');
    if (['invalid-credential', 'wrong-password', 'user-not-found', 'invalid-login-credentials', 'invalid-email'].includes(c)) return 'bad-credentials';
    return { 'email-already-in-use': 'exists', 'too-many-requests': 'slow', 'network-request-failed': 'offline', unavailable: 'offline', 'user-disabled': 'disabled', 'weak-password': 'weak', 'requires-recent-login': 'relogin', 'permission-denied': 'denied' }[c] || (navigator.onLine === false ? 'offline' : 'setup');
  };

  const start = new Promise((done, fail) => {
    const s = document.createElement('script'); s.src = 'assets/js/vendor/firebase.js'; s.onload = done; s.onerror = () => fail({ code: 'unavailable' }); document.head.append(s);
  }).then(() => {
    const app = FB.initializeApp(conf); auth = FB.initializeAuth(app, { persistence: [FB.indexedDBLocalPersistence, FB.browserLocalPersistence, FB.browserSessionPersistence] }); db = FB.getFirestore(app);
    if (CONFIG.emulator && location.hostname === 'localhost') { FB.connectAuthEmulator(auth, CONFIG.emulator.auth, { disableWarnings: true }); FB.connectFirestoreEmulator(db, 'localhost', CONFIG.emulator.db); }
  });
  start.catch(() => {});

  /* ---------- reading ---------- */
  const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const get = async (c, id) => { const s = await FB.getDoc(ref(c, id)); return s.exists() ? s.data() : null; };
  async function plusOf(id) {
    const [p, pays] = await Promise.all([get('plus', id), FB.getDocs(FB.query(FB.collection(db, 'payments'), FB.where('uid', '==', id)))]);
    const last = pays.docs.map(d => ({ ref: d.id, ...d.data() })).sort((a, b) => b.at.toMillis() - a.at.toMillis())[0];
    const open = last && last.state !== 'paid' ? { ref: last.ref, amount: last.amount, state: last.state } : null;
    return p || open ? { state: p ? 'on' : 'none', until: p ? p.until : day(new Date(0)), open } : null;
  }
  // Loads everything about a signed-in person. Changes not yet sent from this device win over the server's copy.
  async function load(fu) {
    touched = new Set(); // changes made while the server is answering are newer than its answer
    const [profile, saved, adm, plus] = await Promise.all([get('users', fu.uid), get('data', fu.uid), get('admins', fu.uid), plusOf(fu.uid)]);
    if (!profile) return null;
    const { created, ...p } = profile, old = read(box(), boxKey(fu.uid));
    if (old && old.dirty) old.dirty.forEach(f => dirty.add(f));
    const d = Object.assign(Store.empty(), pick(saved || {}), pick((user && user.id === fu.uid && data) || (old && old.data) || {}, [...dirty, ...touched]), { plus });
    user = { id: fu.uid, ...p, admin: !!adm }; data = d; pulled = Date.now(); keep(); if (dirty.size) later();
    return user;
  }
  const pick = (o, keys = FIELDS) => Object.fromEntries(keys.filter(k => k in o).map(k => [k, o[k]]));

  /* ---------- writing: changes show at once and are sent a moment later ---------- */
  const later = () => { clearTimeout(timer); timer = setTimeout(push, 1500); };
  let sending = null;
  async function push() {
    clearTimeout(timer); if (sending) await sending; if (!user || !dirty.size) return true;
    const f = [...dirty], id = user.id, out = {}; for (const k of f) out[k] = Array.isArray(data[k]) && CAP[k] ? (k === 'plan' ? data[k].slice(-CAP[k]) : data[k].slice(0, CAP[k])) : data[k];
    dirty = new Set();
    sending = FB.setDoc(ref('data', id), { ...JSON.parse(JSON.stringify(out)), at: FB.serverTimestamp() }, { mergeFields: [...f, 'at'] }).then(() => true, e => { f.forEach(k => dirty.add(k)); if (code(e) !== 'offline') App.toast(L('Could not save your last change', 'கடைசி மாற்றத்தைச் சேமிக்க முடியவில்லை')); return false; });
    const ok = await sending; sending = null; keep(); return ok;
  }
  // Another phone may have changed something, or the owner may have approved a teacher or a payment.
  async function pull() {
    const fu = auth && auth.currentUser; if (!fu || !user || busy) return false;
    const before = JSON.stringify([user, data]);
    try {
      if (!user.verified) { await FB.reload(fu); if (fu.emailVerified) { await FB.getIdToken(fu, true); await FB.updateDoc(ref('users', fu.uid), { verified: true }); } }
      await push(); if (!await load(fu)) return false;
    } catch (e) { return false; }
    App.user = user; return JSON.stringify([user, data]) !== before;
  }
  addEventListener('online', () => push());
  addEventListener('pagehide', () => { if (dirty.size) push(); });
  document.addEventListener('visibilitychange', async () => {
    if (document.hidden) return void push();
    const e = document.activeElement, typing = e && /INPUT|TEXTAREA|SELECT/.test(e.tagName);
    if (Date.now() - pulled > 60000 && await pull() && !typing) App.redraw();
  });

  /* ---------- accounts ---------- */
  function begin(remember) { const h = { cloud: true, until: remember ? Date.now() + WEEK : null }; end(); write(remember ? localStorage : sessionStorage, HINT, h); }
  function end() { write(localStorage, HINT, null); write(sessionStorage, HINT, null); }
  function forget() { if (user) { write(localStorage, boxKey(user.id), null); write(sessionStorage, boxKey(user.id), null); } user = data = null; dirty = new Set(); clearTimeout(timer); end(); }
  const profileFor = (fu, p) => ({ role: p.role, name: p.name, email: fu.email, status: p.role === 'teacher' ? 'waiting' : 'ok', verified: false, created: FB.serverTimestamp(),
    ...(p.role === 'student' ? { consent: true, cls: p.cls, medium: p.medium, stream: p.stream || null } : { classes: p.classes, subject: p.subject || '' }) });
  const normalise = raw => { const v = (raw || '').trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? v : null; };
  const act = async fn => { busy = true; try { await start; return await fn(); } catch (e) { return { ok: false, code: code(e) }; } finally { busy = false; } };

  Object.assign(Auth, {
    DEVICE_ONLY: false, normalise,
    current: () => user,
    signIn: ({ login, password, role, remember }) => act(async () => {
      await FB.setPersistence(auth, remember ? FB.indexedDBLocalPersistence : FB.browserSessionPersistence);
      const { user: fu } = await FB.signInWithEmailAndPassword(auth, normalise(login), password); begin(remember);
      let u; try { u = await load(fu); } catch (e) { forget(); await FB.signOut(auth); throw e; }
      if (!u) { await FB.signOut(auth); forget(); return { ok: false, code: 'unfinished' }; }
      if (u.role !== role) { const r = u.role; forget(); await FB.signOut(auth); return { ok: false, code: 'wrong-role', role: r }; }
      return { ok: true, user: u };
    }),
    register: ({ login, password, remember, ...p }) => act(async () => {
      await FB.setPersistence(auth, remember ? FB.indexedDBLocalPersistence : FB.browserSessionPersistence);
      const email = normalise(login); let fu, fresh = true;
      try { fu = (await FB.createUserWithEmailAndPassword(auth, email, password)).user; }
      catch (e) { // The login exists but its details were never saved (the internet dropped half way): finish it with the same password.
        if (code(e) !== 'exists') throw e;
        try { fu = (await FB.signInWithEmailAndPassword(auth, email, password)).user; } catch (x) { return { ok: false, code: 'exists' }; }
        if (await get('users', fu.uid)) { await FB.signOut(auth); return { ok: false, code: 'exists' }; } fresh = false;
      }
      try { await FB.setDoc(ref('users', fu.uid), profileFor(fu, p)); } catch (e) { if (fresh) await FB.deleteUser(fu).catch(() => {}); await FB.signOut(auth).catch(() => {}); throw e; }
      begin(remember); const u = await load(fu); FB.sendEmailVerification(fu).catch(() => {});
      return { ok: true, user: u, sent: true };
    }),
    requestReset: login => act(async () => { try { await FB.sendPasswordResetEmail(auth, normalise(login)); } catch (e) { if (code(e) !== 'bad-credentials') throw e; } return { ok: true }; }), // never says whether an account exists
    demo: async () => ({ ok: false, code: 'setup' }),
    update(patch) {
      const p = { ...patch }; if ('stream' in p) p.stream = p.stream || null; const was = user; user = { ...user, ...p }; keep();
      FB.updateDoc(ref('users', user.id), p).catch(() => { if (user && user.id === was.id) { user = was; App.user = was; keep(); App.redraw(); } App.toast(L('Could not save. Check your internet and try again.', 'சேமிக்க முடியவில்லை. இணையத்தைச் சரிபார்த்து மீண்டும் முயலவும்.')); });
      return user;
    },
    // Firebase only deletes a login soon after the password was typed, so check that before touching anything.
    remove: () => act(async () => {
      const fu = auth.currentUser; if (!fu || Date.now() - Date.parse(fu.metadata.lastSignInTime) > 4 * 60000) return { ok: false, code: 'relogin' };
      clearTimeout(timer); dirty = new Set(); await Promise.all(['data', 'plus'].map(c => FB.deleteDoc(ref(c, fu.uid)))); await FB.deleteDoc(ref('users', fu.uid)); await FB.deleteUser(fu); forget(); return { ok: true };
    }),
    // Sends what is left first. force: leave even if that fails.
    signOut: force => act(async () => { if (!await push() && !force) return { ok: false, code: 'unsaved' }; forget(); await FB.signOut(auth); return { ok: true }; })
  });
  Object.assign(Store, {
    get(u) { return u && user && u.id === user.id && data ? JSON.parse(JSON.stringify(data)) : Store.empty(); },
    set(u, d) { if (!user || u.id !== user.id) return; for (const k of FIELDS) if (JSON.stringify(d[k]) !== JSON.stringify(data[k])) { dirty.add(k); touched.add(k); } data = { ...d, plus: data.plus }; keep(); if (dirty.size) later(); }
  });

  /* ---------- payments and the owner's page ---------- */
  const list = async (c, ...q) => (await FB.getDocs(FB.query(FB.collection(db, c), ...q))).docs.map(d => ({ id: d.id, ...d.data() }));
  window.Cloud = {
    pull,
    pay: (plan, amount, id) => act(async () => { await FB.setDoc(ref('payments', id), { uid: user.id, name: user.name, email: user.email, plan, amount, state: 'waiting', at: FB.serverTimestamp() }); data.plus = await plusOf(user.id); keep(); return { ok: true }; }),
    resend: () => act(async () => { await FB.sendEmailVerification(auth.currentUser); return { ok: true }; }),
    inbox: () => act(async () => {
      const [teachers, waiting, checked] = await Promise.all([list('users', FB.where('status', '==', 'waiting'), FB.limit(50)), list('payments', FB.where('state', '==', 'waiting'), FB.limit(50)), list('payments', FB.orderBy('at', 'desc'), FB.limit(30))]);
      return { ok: true, teachers, waiting: waiting.sort((a, b) => a.at.toMillis() - b.at.toMillis()), checked: checked.filter(p => p.state !== 'waiting') };
    }),
    teacher: (id, status) => act(async () => { await FB.updateDoc(ref('users', id), { status }); return { ok: true }; }),
    refuse: id => act(async () => { await FB.updateDoc(ref('payments', id), { state: 'refused', checked: FB.serverTimestamp() }); return { ok: true }; }),
    // Marks the payment as found and adds its months, together or not at all.
    approve: id => act(() => FB.runTransaction(db, async t => {
      const s = await t.get(ref('payments', id)), p = s.data(), x = await t.get(ref('plus', p.uid)); if (p.state === 'paid') return { ok: false, code: 'done' };
      const until = Pay.until(Pay.plan(p.plan)[1], x.exists() ? x.data().until : null);
      t.update(ref('payments', id), { state: 'paid', checked: FB.serverTimestamp() }); t.set(ref('plus', p.uid), { until, plan: p.plan, ref: id, at: FB.serverTimestamp() }); return { ok: true, until };
    }))
  };

  /* ---------- opening the site ---------- */
  // Guests see the library at once. Someone who was signed in waits for their account, or gets the saved copy if the internet is gone.
  const known = hint(), first = () => new Promise(r => { const off = FB.onAuthStateChanged(auth, u => { off(); r(u); }); });
  if (!known) {
    end(); try { Object.keys(localStorage).filter(k => k.startsWith(boxKey(''))).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    start.then(first).then(u => { if (u && !busy && !user) return FB.signOut(auth); }).catch(() => {}); // the 7 days are over
  }
  function fromBox() {
    try {
      const k = Object.keys(box()).find(x => x.startsWith(boxKey(''))), o = k && read(box(), k);
      if (!user && o && o.user) { user = o.user; data = Object.assign(Store.empty(), o.data); dirty = new Set(o.dirty); }
    } catch (e) {}
  }
  let opened = false; // the page is already showing
  const opening = known && start.then(first).then(async fu => {
    if (fu && await load(fu)) { if (opened && App.user) App.user = user; return; }
    if (fu) await FB.signOut(auth); forget(); if (opened && App.user) { App.user = null; App.redraw(); }
  }).catch(fromBox);
  Auth.ready = !known ? null : Promise.race([opening, new Promise(r => setTimeout(r, 6000)).then(fromBox)]).then(() => { opened = true; });
})();
