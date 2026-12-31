/* What a signed-in person keeps: saved links, recently opened, planner items, class lists, coins and character, Plus. */
(function () {
  const key = u => 'padasalai.data.' + u.id;
  const empty = () => ({ saved: [], recent: [], plan: [], lists: [], subjects: null, game: null, plus: null });
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const inDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  function sample(u) {
    const d = empty();
    if (u.role === 'student') {
      d.plan = [
        { id: uid(), kind: 'exam', subject: 'Physics', title: 'Revision test 1', date: inDays(9) },
        { id: uid(), kind: 'task', subject: 'Physics', title: 'Laws of motion, book-back problems', date: inDays(1) },
        { id: uid(), kind: 'task', subject: 'Chemistry', title: 'Learn the periodic trends table', date: inDays(2) },
        { id: uid(), kind: 'task', subject: 'Tamil', title: 'Iyal 5 memory poem', date: inDays(4) },
        { id: uid(), kind: 'task', subject: 'Physics', title: 'Units and measurement, one-marks', date: inDays(-1), done: true },
        { id: uid(), kind: 'task', subject: 'Mathematics', title: 'Trigonometry, exercise 3.1', date: inDays(-2), done: true }
      ];
      d.saved = ['mat-11-physics', 'paper-11-quarterly-2026', 'practical-11'];
      d.recent = ['paper-11-half-2026', 'mat-11-chemistry'];
      d.game = { coins: 130, owned: [], wear: { outfit: 'tee', hair: 'curly' }, stars: { 'hs-physics:mix': 2 } };
    } else {
      d.plan = [
        { id: uid(), kind: 'lesson', cls: '10', subject: 'Mathematics', title: 'Trigonometry, heights and distances', date: inDays(1) },
        { id: uid(), kind: 'lesson', cls: '9', subject: 'Mathematics', title: 'Coordinate geometry, distance formula', date: inDays(1) },
        { id: uid(), kind: 'lesson', cls: '10', subject: 'Mathematics', title: 'Trigonometry, exercise 6.2', date: inDays(3) },
        { id: uid(), kind: 'lesson', cls: '10', subject: 'Mathematics', title: 'Similar triangles, revision', date: inDays(-1), done: true }
      ];
      d.saved = ['teach-notes-of-lesson', 'mat-10-maths'];
      d.recent = ['teach-monthly-tests'];
      d.lists = [{ id: uid(), cls: '10', title: 'Quarterly revision, 10th Maths', items: ['mat-10-maths', 'paper-10-quarterly-2026', 'paper-10-midterm-2026'] }];
    }
    return d;
  }
  window.Store = {
    inDays, uid, empty,
    get(u) {
      if (!u) return empty();
      let d = null;
      try { d = JSON.parse(localStorage.getItem(key(u))); } catch (e) {}
      if (!d) { d = u.demo ? sample(u) : empty(); this.set(u, d); }
      return Object.assign(empty(), d);
    },
    set(u, d) { try { localStorage.setItem(key(u), JSON.stringify(d)); } catch (e) {} },
    change(u, fn) { const d = this.get(u); fn(d); this.set(u, d); return d; }
  };
})();
