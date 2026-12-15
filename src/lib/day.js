import { randomShape } from './shapes.js';
import { colorFor } from './colors.js';
import { autoPlace } from './placement.js';
import { addDays, norm } from './date.js';

export const emptyState = () => ({
  v: 2,
  offset: 0,        // test mode: days added to the real date
  todo: [],         // [{id, text}]
  done: [],         // [{id, text}]
  habits: [],       // every habit name ever entered, unique
  cells: [],        // the merged map: [x, y, color]
  active: null,     // the newest piece: {day, cells: [[x, y, color, streak]]}
  lastEnd: null,    // date the day was last ended
  yesterday: {},    // habits done on lastEnd: {normalisedName: streak}
});

/**
 * End the day `t`: the previous active piece joins the map, today's done
 * items become a new random piece. A habit's streak grows only if it was
 * done on the day just before; otherwise it starts again from 1 (red).
 */
export function endDay(state, t, rnd = Math.random) {
  if (state.lastEnd === t) return state;
  const s = { ...state };
  const map = s.active ? s.cells.concat(s.active.cells.map(([x, y, c]) => [x, y, c])) : s.cells.slice();
  const continues = s.lastEnd === addDays(t, -1);

  const today = {};
  for (const it of s.done) {
    const k = norm(it.text);
    if (!k || today[k]) continue;
    today[k] = continues && s.yesterday[k] ? s.yesterday[k] + 1 : 1;
  }
  const streaks = Object.values(today).sort((a, b) => b - a);

  let active = null;
  if (streaks.length) {
    const shape = randomShape(streaks.length, rnd);
    const piece = shape.map(([x, y], i) => [x, y, colorFor(streaks[i]), streaks[i]]);
    active = { day: t, cells: autoPlace(piece, map) };
  }
  return { ...s, cells: map, active, done: [], lastEnd: t, yesterday: today };
}

/** Add a habit to today's list, and to the catalogue if it is new. */
export function addItem(state, text, id) {
  const name = text.trim().replace(/\s+/g, ' ');
  const k = norm(name);
  if (!k) return state;
  if ([...state.todo, ...state.done].some((i) => norm(i.text) === k)) return state;
  const known = state.habits.find((h) => norm(h) === k);
  return {
    ...state,
    todo: [...state.todo, { id, text: known || name }],
    habits: known ? state.habits : [...state.habits, name],
  };
}
