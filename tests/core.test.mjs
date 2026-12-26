import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const C = createRequire(import.meta.url)('../app/sync-core.js');
const T = 1.8e12;
test('시계는 뒤로 가지 않고, 먼 미래는 믿지 않는다', () => {
  const c = new C.Clock('aaa'), a = c.next(T), b = c.next(T - 5000), d = c.next(T + 1); assert.ok(a < b && b < d);
  c.see(new C.Clock('zzz').next(T + 9e8), T); assert.equal(c.last, d);
});
test('서로 다른 칸을 고치면 둘 다 남고, 순서와 상관없이 같은 결과', () => {
  const a = new C.Clock('a'), b = new C.Clock('b'), base = C.write({}, { text: '안녕', todos: { x: { t: '숙제', d: 0 } } }, a.next(T));
  const l = C.write(structuredClone(base), { todos: { x: { d: 1 } } }, a.next(T + 1)), r = C.write(structuredClone(base), { text: '바꿈', todos: { y: { t: '새 일' } } }, b.next(T + 2));
  const m1 = structuredClone(l), m2 = structuredClone(r); C.mergeInto(m1, r); C.mergeInto(m2, l);
  assert.deepEqual(C.read(m1), C.read(m2)); assert.deepEqual(C.read(m1), { text: '바꿈', todos: { x: { t: '숙제', d: 1 }, y: { t: '새 일' } } }); assert.ok(C.equal(m1, m2));
});
test('지운 것은 되살아나지 않고, 지운 뒤 다시 쓰면 살아난다', () => {
  const a = new C.Clock('a'), base = C.write({}, { items: { p: { x: 1, y: 2 } } }, a.next(T)), del = C.write(structuredClone(base), { items: { p: null } }, a.next(T + 1));
  C.mergeInto(del, base); assert.deepEqual(C.read(del), { items: { p: null } });
  const back = C.write(structuredClone(del), { items: { p: { x: 9 } } }, a.next(T + 2)); assert.deepEqual(C.read(back), { items: { p: { x: 9 } } });
});
test('무작위로 고치고 합쳐도 세 기기가 같아진다', () => {
  let s = 7; const R = n => (s = s * 1103515245 + 12345 & 0x7fffffff) % n; const dev = ['a', 'b', 'c'].map(n => ({ c: new C.Clock(n), d: {} }));
  for (let i = 0; i < 3000; i++) { const x = dev[R(3)], k = 'k' + R(5), v = [null, R(9), { a: R(9) }, { b: { c: R(9) } }, [R(9)]][R(5)]; C.write(x.d, { [k]: v }, x.c.next(T + i - R(50))); if (R(9) === 0) { const y = dev[R(3)]; C.mergeInto(y.d, structuredClone(x.d)); Object.values(y.d).forEach(([z]) => y.c.see(z, T + 1e5)); } }
  for (let n = 0; n < 2; n++) for (const x of dev) for (const y of dev) if (x !== y) C.mergeInto(x.d, structuredClone(y.d));
  assert.deepEqual(C.read(dev[0].d), C.read(dev[1].d)); assert.deepEqual(C.read(dev[1].d), C.read(dev[2].d));
});
test('암호: 되돌아오고, 바꿔치기와 다른 열쇠는 거절', async () => {
  const k = C.rand(32), ct = await C.seal(k, 'g/r', { 일기: '비밀' }); assert.deepEqual(await C.unseal(k, 'g/r', ct), { 일기: '비밀' });
  await assert.rejects(C.unseal(k, 'g/other', ct)); await assert.rejects(C.unseal(C.rand(32), 'g/r', ct));
  const c = C.newCode(); assert.match(c, /^[2-9A-Z]{4}-[2-9A-Z]{4}-[2-9A-Z]{4}$/); assert.equal((await C.codeKeys(c)).id, (await C.codeKeys(c.toLowerCase().replace(/-/g, ' '))).id);
});
test('잘못된 기록은 받지 않는다', () => { for (const x of [[], { a: [1, 2] }, { __proto__x: 1 }, { 'a\n__proto__': ['000000000000a', 1] }]) assert.throws(() => C.check(x)); assert.equal({}.p, undefined); });
