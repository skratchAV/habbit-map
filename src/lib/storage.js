import { emptyState } from './day.js';
import { colorFor } from './colors.js';
import { addDays, norm } from './date.js';

const DB = 'habit-map';
const STORE = 'kv';
const KEY = 'state';

function open() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

let dbPromise = null;
const db = () => (dbPromise ||= open());

export async function loadState() {
  try {
    const d = await db();
    const saved = await new Promise((resolve, reject) => {
      const req = d.transaction(STORE).objectStore(STORE).get(KEY);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    if (saved) return { ...emptyState(), ...saved };
  } catch (e) {
    console.warn('IndexedDB недоступна', e);
  }
  return migrateLocalStorage() || emptyState();
}

export async function saveState(state) {
  try {
    const d = await db();
    await new Promise((resolve, reject) => {
      const tx = d.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(state, KEY);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  } catch (e) {
    console.warn('Не удалось сохранить', e);
  }
}

/** Carry over data from the first (single-file) version of the page. */
function migrateLocalStorage() {
  let old;
  try { old = JSON.parse(localStorage.getItem('habitmap.v1') || 'null'); } catch { return null; }
  if (!old) return null;
  const s = emptyState();
  const streakOn = (k, day) => {
    const days = new Set(old.habits?.[k]?.days || []);
    let n = 0;
    for (let d = day; days.has(d); d = addDays(d, -1)) n++;
    return n;
  };
  for (const p of old.pieces || []) {
    for (const [x, y, k] of p.cells) s.cells.push([x, y, colorFor(streakOn(k, p.d))]);
  }
  if (old.active) {
    s.active = {
      day: old.active.d,
      cells: old.active.cells.map(([x, y, k]) => { const n = streakOn(k, old.active.d); return [x, y, colorFor(n), n]; }),
    };
  }
  s.habits = Object.values(old.habits || {}).map((h) => h.name);
  s.todo = old.todo || [];
  s.done = old.done || [];
  s.lastEnd = old.lastEnd || null;
  if (s.lastEnd) {
    for (const k of Object.keys(old.habits || {})) {
      const n = streakOn(k, s.lastEnd);
      if (n) s.yesterday[norm(k)] = n;
    }
  }
  return s;
}
