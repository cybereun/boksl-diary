import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../app/rhythm.js');
test('다음 날짜: 한 번, 매주, 매달, 매년, 며칠마다', () => {
  assert.equal(R.next({ d: '2027-03-10', r: '0' }, '2027-03-10'), '2027-03-10'); assert.equal(R.next({ d: '2027-03-10', r: '0' }, '2027-03-11'), ''); assert.equal(R.next({ d: '', r: 'w' }, '2027-03-11'), '');
  assert.equal(R.next({ d: '2027-03-10', r: 'w' }, '2027-03-11'), '2027-03-17'); assert.equal(R.next({ d: '2027-03-10', r: 'w' }, '2027-01-01'), '2027-03-10');
  assert.equal(R.next({ d: '2027-01-31', r: 'm' }, '2027-02-01'), '2027-02-28'); assert.equal(R.next({ d: '2027-01-31', r: 'm' }, '2027-03-01'), '2027-03-31'); assert.equal(R.next({ d: '2027-01-05', r: 'm' }, '2027-02-06'), '2027-03-05');
  assert.equal(R.next({ d: '2028-02-29', r: 'y' }, '2029-01-01'), '2029-02-28'); assert.equal(R.next({ d: '2028-02-29', r: 'y' }, '2032-01-01'), '2032-02-29'); assert.equal(R.next({ d: '2027-05-01', r: 'y' }, '2027-05-02'), '2028-05-01');
  assert.equal(R.next({ k: 'cycle', d: '2027-03-01', r: 'c', v: '30' }, '2027-03-01'), '2027-03-31'); assert.equal(R.next({ k: 'cycle', d: '2027-03-01', r: 'c', v: '' }, '2027-04-01'), '2027-04-26'); assert.equal(R.next({ k: 'home', d: '2027-03-01', r: 'c', v: '10' }, '2027-03-01'), '2027-03-01');
});
test('하루에 하나만, 가까운 것 먼저, 정한 날에만', () => {
  const a = { k: 'exam', n: '수학', d: '2027-03-10', r: '0', l: '3', o: 1 }, b = { k: 'event', n: '생일', d: '2027-03-08', r: '0', l: '1', o: 2 };
  assert.deepEqual(R.plan([a, b], '2027-03-01', 20).map(([d, p]) => [d, R.text(p)]), [['2027-03-07', '내일, 생일 외 1개'], ['2027-03-09', '내일, 수학']]);
  assert.equal(R.alarm([a], '2027-03-10'), null); assert.equal(R.text(R.show([a], '2027-03-10')), '오늘, 수학'); assert.equal(R.show([a], '2027-03-08'), null); assert.equal(R.text(R.show([{ k: 'cycle', n: '', d: '2027-03-01', r: 'c', v: 28, l: '2' }], '2027-03-27')), '이틀 뒤, 내 주기');
});
test('내 주기: 시작한 날 더하기, 빼기, 예정일', () => {
  const put = (x, d) => { const { log, ...r } = d; return { ...x, ...r, log: Object.fromEntries(Object.entries({ ...x.log, ...log }).filter(([, v]) => v)) }; };
  let x = { k: 'cycle', r: 'c', v: '28', d: '' }; for (const d of ['2027-02-01', '2027-03-02', '2027-01-04', '2027-03-02']) x = put(x, R.addStart(x, d));
  assert.deepEqual(R.starts(x), ['2027-03-02', '2027-02-01', '2027-01-04']); assert.deepEqual(R.gaps(x), [29, 28]); assert.deepEqual(R.ahead(x, '2027-03-02', 2), ['2027-03-30', '2027-04-27']);
  x = put(x, R.dropStart(x, '2027-03-02')); assert.equal(x.d, '2027-02-01'); assert.deepEqual(R.starts(x), ['2027-02-01', '2027-01-04']); x = put(x, R.dropStart(x, '2027-01-04')); x = put(x, R.dropStart(x, '2027-02-01')); assert.equal(x.d, ''); assert.deepEqual(R.starts(x), []); assert.deepEqual(R.ahead(x, '2027-03-02', 2), []);
});
