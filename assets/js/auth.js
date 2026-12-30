/* Accounts.

   GitHub Pages has no server, so this driver keeps accounts in this browser only.
   It makes every screen work end to end, but it is NOT real security: nothing is
   checked by a server, and an account made here does not exist on another device.

   To go live, replace `driver` with one that calls your accounts service (Firebase,
   Supabase or your own API) and set DEVICE_ONLY to false. The rest of the site only
   uses the methods below, all of which return { ok, user } or { ok:false, code }. */
(function () {
  const DEVICE_ONLY = true;
  const ACC = 'padasalai.accounts', SES = 'padasalai.session';
  const WEEK = 7 * 864e5; // how long "keep me signed in" lasts
  const enc = new TextEncoder();
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const read = (s, k, d) => { try { return JSON.parse(s.getItem(k)) || d; } catch (e) { return d; } };
  const write = (s, k, v) => { try { s.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

  // Email, or a 10-digit Indian mobile number with or without +91. Returns null if neither.
  function normalise(raw) {
    const v = (raw || '').trim().toLowerCase();
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return v;
    const d = v.replace(/[\s()-]/g, '').replace(/^(\+?91|0)(?=\d{10}$)/, '');
    return /^[6-9]\d{9}$/.test(d) ? d : null;
  }
  async function hash(password, salt) {
    const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(salt), iterations: 210000 }, key, 256));
  }
  const pub = a => { if (!a) return null; const { salt, hash, ...u } = a; return u; };
  const accounts = () => read(localStorage, ACC, {});

  const driver = {
    async signIn({ login, password, role, remember }) {
      const id = normalise(login), a = id && accounts()[id];
      const h = await hash(password, a ? a.salt : 'none');
      if (!a || !a.hash || a.hash !== h) return { ok: false, code: 'bad-credentials' };
      if (a.role !== role) return { ok: false, code: 'wrong-role', role: a.role };
      this.start(id, remember);
      return { ok: true, user: pub(a) };
    },
    async register(p) {
      const id = normalise(p.login), all = accounts();
      if (all[id]) return { ok: false, code: 'exists' };
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      const { password, login, remember, ...profile } = p;
      all[id] = { ...profile, id, salt, hash: await hash(password, salt) };
      if (!write(localStorage, ACC, all)) return { ok: false, code: 'storage' };
      this.start(id, remember);
      return { ok: true, user: pub(all[id]) };
    },
    async requestReset() { return { ok: false, code: 'unavailable' }; },
    async demo(role) {
      const id = 'demo-' + role, all = accounts();
      all[id] = all[id] || (role === 'student'
        ? { id, demo: true, role, name: 'Kavin', cls: '11', medium: 'tamil', stream: 'sci' }
        : { id, demo: true, role, name: 'Meena', classes: ['9', '10'], subject: 'Mathematics' });
      if (!write(localStorage, ACC, all)) return { ok: false, code: 'storage' };
      this.start(id, false);
      return { ok: true, user: pub(all[id]) };
    },
    start(id, remember) { this.signOut(); write(remember ? localStorage : sessionStorage, SES, { id, until: remember ? Date.now() + WEEK : null }); },
    current() { const s = read(sessionStorage, SES, null) || read(localStorage, SES, null); if (!s || !s.id || (s.until && s.until < Date.now())) return null; return pub(accounts()[s.id]); },
    update(patch) {
      const u = this.current(), all = accounts();
      if (!u) return null;
      Object.assign(all[u.id], patch); write(localStorage, ACC, all); return pub(all[u.id]);
    },
    remove() {
      const u = this.current(), all = accounts();
      if (!u) return;
      delete all[u.id]; write(localStorage, ACC, all); try { localStorage.removeItem('padasalai.data.' + u.id); } catch (e) {} this.signOut();
    },
    signOut() { try { sessionStorage.removeItem(SES); localStorage.removeItem(SES); } catch (e) {} }
  };

  window.Auth = Object.assign(driver, { DEVICE_ONLY, normalise });
})();
