export const ymd = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Local date string, shifted by `offset` days (test mode) and `shift`. */
export function localDay(offset = 0, shift = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset + shift);
  return ymd(d);
}

export function addDays(day, n) {
  const [y, m, d] = day.split('-').map(Number);
  return ymd(new Date(y, m - 1, d + n));
}

export function humanDay(day) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
}

export const norm = (t) => t.trim().toLowerCase().replace(/\s+/g, ' ');
