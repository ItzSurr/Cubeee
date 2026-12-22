import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SOLVED, apply, caseState, normalize } from '../src/core/cube.ts';
import { CASES } from '../src/core/algs.ts';
import { scramble3x3 } from '../src/core/scramble.ts';
import { averageOf, fmt } from '../src/core/stats.ts';

const TOP = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 36, 37, 38, 45, 46, 47];
const U = ['', 'U', 'U2', "U'"];
const Y = ['', 'y', 'y2', "y'"];
const f2lSolved = (s) => [...s].every((c, i) => TOP.includes(i) || c === SOLVED[i]);
const ollKey = (s) => U.map((u) => { const t = apply(s, u); return TOP.map((i) => +(t[i] === 'U')).join(''); }).sort()[0];
const pllKey = (s) => U.flatMap((a) => Y.map((b) => normalize(apply(s, `${a} ${b}`)))).sort()[0];

test('mô hình Rubik', () => {
  for (const m of 'UDRLFBudrlfbMESxyz') assert.equal(apply(SOLVED, `${m} ${m} ${m} ${m}`), SOLVED, m);
  assert.equal(apply(SOLVED, "R U R' U' ".repeat(6)), SOLVED);
  assert.equal(apply(SOLVED, 'R U '.repeat(105)), SOLVED);
  assert.notEqual(apply(SOLVED, 'R U '.repeat(35)), SOLVED);
  assert.equal(apply(SOLVED, 'R')[2], 'F');
  assert.equal(apply(SOLVED, 'U')[36], 'F');
  assert.equal(apply(SOLVED, 'F')[9], 'U');
  for (const [a, b] of [['r', "R M'"], ['x', "r L'"], ['y', "u D'"], ['z', "f B'"]])
    assert.equal(apply(SOLVED, a), apply(SOLVED, b), a);
});

test('57 OLL: giữ F2L, phủ đủ 57 trường hợp khác nhau', () => {
  const list = CASES.filter((c) => c.set === 'OLL');
  assert.equal(list.length, 57);
  const seen = new Map([[ollKey(SOLVED), 'đã giải']]);
  const dot = [], cross = [], corners = [], errors = [];
  list.forEach((c, i) => {
    const s = caseState(c.alg);
    if (!f2lSolved(s)) errors.push(`${c.name} phá F2L`);
    const k = ollKey(s);
    if (seen.has(k)) errors.push(`${c.name} trùng ${seen.get(k)}`);
    seen.set(k, c.name);
    const edges = [1, 3, 5, 7].filter((j) => s[j] === 'U').length;
    if (edges === 0) dot.push(i + 1);
    if (edges === 4) cross.push(i + 1);
    if ([0, 2, 6, 8].every((j) => s[j] === 'U')) corners.push(i + 1);
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(dot, [1, 2, 3, 4, 17, 18, 19, 20]);
  assert.deepEqual(cross, [21, 22, 23, 24, 25, 26, 27]);
  assert.deepEqual(corners, [20, 28, 57]);
});

test('21 PLL: chỉ hoán vị tầng cuối, phủ đủ 21 trường hợp', () => {
  const list = CASES.filter((c) => c.set === 'PLL');
  assert.equal(list.length, 21);
  const seen = new Map([[pllKey(SOLVED), 'đã giải']]);
  const errors = [];
  for (const c of list) {
    const s = caseState(c.alg);
    if (!f2lSolved(s) || s.slice(0, 9) !== SOLVED.slice(0, 9)) errors.push(`${c.name} sai`);
    const k = pllKey(s);
    if (seen.has(k)) errors.push(`${c.name} trùng ${seen.get(k)}`);
    seen.set(k, c.name);
  }
  assert.deepEqual(errors, []);
});

test('scramble không có nước thừa', () => {
  const axis = (m) => 'UDRLFB'.indexOf(m[0]) >> 1;
  for (let n = 0; n < 2000; n++) {
    const s = scramble3x3().split(' ');
    assert.equal(s.length, 20);
    s.forEach((m, i) => {
      if (i > 0) assert.notEqual(m[0], s[i - 1][0]);
      if (i > 1) assert.ok(!(axis(m) === axis(s[i - 1]) && axis(m) === axis(s[i - 2])));
    });
  }
});

test('thống kê kiểu WCA', () => {
  const solve = (sec, penalty = 'OK') => ({ ms: sec * 1000, penalty });
  const five = [solve(10), solve(11), solve(12, '+2'), solve(9), solve(30, 'DNF')];
  assert.equal(averageOf(five, 5), 1167); // (10 + 11 + 14) / 3
  assert.equal(fmt(averageOf([...five.slice(0, 4), solve(1, 'DNF')], 5)), '11.67');
  assert.equal(fmt(averageOf([solve(1, 'DNF'), ...five.slice(1)], 5)), 'DNF');
  assert.equal(fmt(6523), '1:05.23');
});

import { validate } from '../src/core/validate.ts';
import { TWO_LOOK } from '../src/core/algs.ts';
import { scramble, EVENTS } from '../src/core/scramble.ts';

test('kiểm tra trạng thái hợp lệ', () => {
  let state = SOLVED;
  for (let i = 0; i < 300; i++) { state = apply(state, scramble3x3()); assert.equal(validate(state), ''); }
  const move = (pairs) => { const a = [...SOLVED]; for (const [i, j] of pairs) a[i] = SOLVED[j]; return a.join(''); };
  assert.match(validate(move([[8, 9], [9, 20], [20, 8]])), /vặn/);
  assert.match(validate(move([[7, 19], [19, 7]])), /lật/);
  assert.match(validate(move([[19, 10], [10, 19]])), /parity/);
  assert.match(validate(move([[0, 9]])), /9 ô/);
});

test('2-Look và scramble các loại cube', () => {
  const edges = (id) => { const s = caseState(TWO_LOOK.find((c) => c.id === id).alg); return [1, 3, 5, 7].filter((j) => s[j] === 'U').join(); };
  assert.ok(TWO_LOOK.every((c) => f2lSolved(caseState(c.alg))));
  assert.ok(['3,5', '1,7'].includes(edges('2L-line')));
  assert.ok(['1,3', '1,5', '3,7', '5,7'].includes(edges('2L-L')));
  assert.equal(edges('2L-dot'), '');
  for (const e of EVENTS) assert.ok(scramble(e).split(' ').every((m) => /^3?[UDRLFB]w?['2]?$/.test(m)), e);
});
