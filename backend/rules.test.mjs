// Tries to break firestore.rules the way a dishonest visitor would. Run: npm test
import { readFileSync } from 'node:fs';
import { test, before, beforeEach, after } from 'node:test';
import assert from 'node:assert';
import { initializeTestEnvironment, assertFails as no, assertSucceeds as yes } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, collection, query, where, serverTimestamp, writeBatch } from 'firebase/firestore';

let env; const now = serverTimestamp, REF = '123456789012';
const db = (uid, extra = {}) => env.authenticatedContext(uid, { email: uid + '@x.in', email_verified: false, ...extra }).firestore();
const guest = () => env.unauthenticatedContext().firestore();
const student = (o = {}) => ({ role: 'student', name: 'Asha', email: 'asha@x.in', status: 'ok', verified: false, consent: true, created: now(), cls: '10', medium: 'tamil', stream: null, ...o });
const teacher = (o = {}) => ({ role: 'teacher', name: 'Meena', email: 'meena@x.in', status: 'waiting', verified: false, created: now(), classes: ['9', '10'], subject: 'Science', ...o });
const pay = (o = {}) => ({ uid: 'asha', name: 'Asha', email: 'asha@x.in', plan: 'm1', amount: 50, state: 'waiting', at: now(), ...o });
const seed = fn => env.withSecurityRulesDisabled(c => fn(c.firestore()));

before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-rules', firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8085 } }); });
beforeEach(async () => { await env.clearFirestore(); await seed(d => setDoc(doc(d, 'admins/owner'), { note: 'made in the console' })); });
after(() => env.cleanup());

test('profiles: sign up', async () => {
  await yes(setDoc(doc(db('asha'), 'users/asha'), student())); await yes(setDoc(doc(db('meena'), 'users/meena'), teacher()));
  await no(setDoc(doc(guest(), 'users/x'), student()));
  await no(setDoc(doc(db('ravi'), 'users/other'), student({ email: 'ravi@x.in' })));
  for (const bad of [{ consent: false }, { name: '' }, { name: 'x'.repeat(61) }, { cls: '13' }, { role: 'owner' }, { status: 'waiting' }, { verified: true }, { email: 'someone@else.in' }, { admin: true }, { created: new Date(0) }])
    await no(setDoc(doc(db('asha2', { email: 'asha@x.in' }), 'users/asha2'), student(bad)));
  await no(setDoc(doc(db('meena2', { email: 'meena@x.in' }), 'users/meena2'), teacher({ status: 'ok' }))); // cannot approve oneself
  await no(setDoc(doc(db('meena2', { email: 'meena@x.in' }), 'users/meena2'), teacher({ classes: [] })));
});
test('profiles: changes and reading', async () => {
  await seed(async d => { await setDoc(doc(d, 'users/asha'), student()); await setDoc(doc(d, 'users/meena'), teacher()); });
  await yes(updateDoc(doc(db('asha'), 'users/asha'), { name: 'Asha R', cls: '11', stream: 'sci' }));
  await no(updateDoc(doc(db('asha'), 'users/asha'), { role: 'teacher' })); await no(updateDoc(doc(db('asha'), 'users/asha'), { email: 'b@x.in' }));
  await no(updateDoc(doc(db('meena'), 'users/meena'), { status: 'ok' })); await no(updateDoc(doc(db('asha'), 'users/meena'), { name: 'Hacked' }));
  await no(updateDoc(doc(db('meena'), 'users/meena'), { verified: true })); await yes(updateDoc(doc(db('meena', { email_verified: true }), 'users/meena'), { verified: true }));
  await no(getDoc(doc(db('asha'), 'users/meena'))); await no(getDocs(collection(db('asha'), 'users'))); await no(getDoc(doc(guest(), 'users/asha')));
  await yes(getDocs(query(collection(db('owner'), 'users'), where('status', '==', 'waiting'))));
  await yes(updateDoc(doc(db('owner'), 'users/meena'), { status: 'ok' })); await no(updateDoc(doc(db('owner'), 'users/meena'), { name: 'Changed' })); await no(updateDoc(doc(db('owner'), 'users/meena'), { status: 'boss' }));
  await no(deleteDoc(doc(db('asha'), 'users/meena'))); await yes(deleteDoc(doc(db('asha'), 'users/asha')));
});
test('saved data is private', async () => {
  const d = doc(db('asha'), 'data/asha');
  await yes(setDoc(d, { saved: ['a'], game: { coins: 5 }, at: now() })); await yes(setDoc(d, { plan: [], at: now() }, { mergeFields: ['plan', 'at'] })); await yes(getDoc(d));
  await no(setDoc(d, { plus: { state: 'on' }, at: now() })); await no(setDoc(d, { saved: Array(301).fill('a'), at: now() })); await no(setDoc(d, { saved: 'a', at: now() })); await no(setDoc(d, { saved: [] }));
  for (const who of [db('ravi'), db('owner'), guest()]) { await no(getDoc(doc(who, 'data/asha'))); await no(setDoc(doc(who, 'data/asha'), { saved: [], at: now() })); }
});
test('payments cannot be faked', async () => {
  const at = (who, ref) => doc(db(who), 'payments/' + ref);
  await yes(setDoc(at('asha', REF), pay())); await yes(setDoc(at('asha', '123456789013'), pay({ plan: 'm12', amount: 450 })));
  await no(setDoc(at('ravi', REF), pay({ uid: 'ravi', name: 'Ravi', email: 'ravi@x.in' }))); await no(setDoc(at('asha', REF), pay())); // a reference works once
  for (const [bad, ref] of [[{ amount: 1 }], [{ plan: 'm12' }], [{ plan: 'free' }], [{ state: 'paid' }], [{ uid: 'ravi' }], [{ email: 'b@x.in' }], [{ at: new Date(0) }], [{ checked: true }], [{}, '12'], [{}, '12345678901a']]) await no(setDoc(at('asha', ref || '999999999999'), pay(bad)));
  await no(updateDoc(at('asha', REF), { state: 'paid' })); await no(deleteDoc(at('asha', REF)));
  await no(getDoc(at('ravi', REF))); await no(getDocs(collection(db('ravi'), 'payments'))); await yes(getDocs(query(collection(db('asha'), 'payments'), where('uid', '==', 'asha')))); await no(getDocs(query(collection(db('ravi'), 'payments'), where('uid', '==', 'asha'))));
  await no(updateDoc(at('owner', REF), { amount: 1 })); await yes(updateDoc(at('owner', REF), { state: 'refused', checked: now() })); await yes(updateDoc(at('owner', REF), { state: 'paid', checked: now() })); await no(updateDoc(at('owner', REF), { state: 'refused' }));
});
test('only the owner gives Plus, and nobody makes owners', async () => {
  const plus = { until: '2027-01-31', plan: 'm1', ref: REF, at: now() };
  await no(setDoc(doc(db('asha'), 'plus/asha'), plus)); await yes(setDoc(doc(db('owner'), 'plus/asha'), plus)); await yes(getDoc(doc(db('asha'), 'plus/asha'))); await no(getDoc(doc(db('ravi'), 'plus/asha')));
  await no(updateDoc(doc(db('asha'), 'plus/asha'), { until: '2099-01-01' })); await no(setDoc(doc(db('owner'), 'plus/asha'), { ...plus, until: 'forever' }));
  await no(setDoc(doc(db('asha'), 'admins/asha'), {})); await no(setDoc(doc(db('owner'), 'admins/asha'), {})); await no(getDoc(doc(db('asha'), 'admins/owner'))); await yes(getDoc(doc(db('owner'), 'admins/owner')));
  const mine = db('asha'), b = writeBatch(mine); b.set(doc(mine, 'admins/asha'), {}); b.set(doc(mine, 'plus/asha'), plus); await no(b.commit()); // both at once is no way in
  await no(setDoc(doc(db('asha'), 'other/x'), {}));
});
test('prices match pay.js', () => {
  const js = readFileSync(new URL('../assets/js/pay.js', import.meta.url), 'utf8'), rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  const site = [...js.matchAll(/\['(m\d+)', \d+, (\d+),/g)].map(m => m[1] + m[2]), server = [...rules.match(/price\(plan\) \{ return \{(.*?)\}/)[1].matchAll(/'(m\d+)': (\d+)/g)].map(m => m[1] + m[2]);
  assert.ok(site.length === 3); assert.deepEqual(site, server);
});
