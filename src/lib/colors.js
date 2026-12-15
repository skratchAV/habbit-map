/** Hue for a streak length: 1 → red (0), 4 → yellow (50), 10+ → green (130). */
export function hueFor(streak) {
  const n = Math.max(1, streak);
  if (n >= 10) return 130;
  if (n <= 4) return ((n - 1) / 3) * 50;
  return 50 + ((n - 4) / 6) * 80;
}

export function colorFor(streak) {
  const h = hueFor(streak);
  const s = h >= 70 ? 62 : 85;
  const l = h >= 70 ? 40 + ((130 - h) / 60) * 8 : h > 40 ? 50 : 52;
  return `hsl(${Math.round(h)} ${s}% ${Math.round(l)}%)`;
}
