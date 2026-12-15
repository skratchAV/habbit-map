import test from 'node:test';
import assert from 'node:assert/strict';
import { randomShape } from './shapes.js';
import { hueFor } from './colors.js';
import { endDay, emptyState, addItem } from './day.js';
import { boardBox, occupied, isValid, rotate } from './placement.js';

const connected = (cells) => {
  const s = occupied(cells); const seen = new Set(); const st = [cells[0]];
  while (st.length) {
    const [x, y] = st.pop(); const k = `${x},${y}`;
    if (seen.has(k) || !s.has(k)) continue; seen.add(k);
    st.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
  }
  return seen.size === cells.length;
};

test('random shapes are connected, unique cells, varied', () => {
  const kinds = new Set();
  for (let i = 0; i < 300; i++) {
    const n = 1 + (i % 9);
    const s = randomShape(n);
    assert.equal(s.length, n);
    assert.equal(occupied(s).size, n);
    assert.ok(connected(s));
    if (n === 4) kinds.add(JSON.stringify(s.map(([x, y]) => [x, y]).sort()));
  }
  assert.ok(kinds.size > 4);
});

test('hues: red, yellow at 4, green at 10+', () => {
  assert.equal(hueFor(1), 0); assert.equal(hueFor(4), 50); assert.equal(hueFor(10), 130); assert.equal(hueFor(30), 130);
  assert.ok(hueFor(7) > 50 && hueFor(7) < 130);
});

test('streak grows only on consecutive days', () => {
  let s = emptyState();
  s = addItem(s, 'Зарядка', 'a');
  s = { ...s, done: s.todo, todo: [] };
  s = endDay(s, '2026-12-01');
  assert.equal(s.yesterday['зарядка'], 1);
  s = { ...s, done: [{ id: 'b', text: 'зарядка' }] };
  s = endDay(s, '2026-12-02');
  assert.equal(s.yesterday['зарядка'], 2);
  s = { ...s, done: [{ id: 'c', text: 'Зарядка' }] };
  s = endDay(s, '2026-12-04');
  assert.equal(s.yesterday['зарядка'], 1, 'skipped a day → starts again');
  assert.equal(endDay(s, '2026-12-04'), s, 'once per day');
});

test('pieces never overlap, always touch, stay ≤60% of board', () => {
  let s = emptyState();
  for (let d = 1; d <= 25; d++) {
    const n = 1 + (d % 7);
    s = { ...s, done: Array.from({ length: n }, (_, i) => ({ id: `${d}-${i}`, text: `h${i}` })) };
    s = endDay(s, `2026-11-${String(d).padStart(2, '0')}`);
    const occ = occupied(s.cells);
    assert.ok(isValid(s.active.cells, occ));
    const r = rotate(s.active.cells);
    assert.equal(r.length, s.active.cells.length);
  }
  const all = s.cells.concat(s.active.cells);
  assert.equal(occupied(all).size, all.length);
  const b = boardBox(all);
  assert.ok(all.length / (b.n * b.n) <= 0.6);
});

test('catalogue has no duplicates', () => {
  let s = emptyState();
  s = addItem(s, 'Чтение', '1');
  s = { ...s, done: s.todo, todo: [] };
  s = endDay(s, '2026-12-01');
  s = addItem(s, '  чтение ', '2');
  assert.deepEqual(s.habits, ['Чтение']);
  assert.equal(s.todo[0].text, 'Чтение');
});
