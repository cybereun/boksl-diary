import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module'; import { readFileSync } from 'node:fs';
const C = createRequire(import.meta.url)('../app/calendar.js'), want = JSON.parse(readFileSync(new URL('./holidays-kr.json', import.meta.url)));
test('2027~2050년 공휴일과 대체 휴일이 공휴일 자료와 같다', () => {
  for (let y = 2027; y <= 2050; y++) assert.deepEqual(Object.keys(C.year(y)).filter(d => !C.year(y)[d].endsWith('선거일')).sort(), want.filter(d => d.startsWith(y + '-')), String(y));
});
test('이름', () => { assert.equal(C.holiday('2028-10-03'), '개천절, 추석'); assert.equal(C.holiday('2027-02-09'), '대체 휴일'); assert.equal(C.fun('2031-02-14'), '밸런타인'); assert.equal(C.fun('2027-11-18'), '수능'); assert.equal(C.holiday('2030-07-02'), ''); });
