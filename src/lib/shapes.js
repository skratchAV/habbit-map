const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** Normalise cells so the smallest x and y are 0. */
export function normalize(cells) {
  const mx = Math.min(...cells.map((c) => c[0]));
  const my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y, ...rest]) => [x - mx, y - my, ...rest]);
}

/**
 * Random connected polyomino of n cells.
 * Grows from one cell; the frontier keeps duplicates, so cells touching
 * several existing ones are likelier and shapes stay fairly compact.
 * Cells are returned in growth order: the first ones are the core.
 */
export function randomShape(n, rnd = Math.random) {
  const cells = [[0, 0]];
  const taken = new Set(['0,0']);
  while (cells.length < n) {
    const frontier = [];
    for (const [x, y] of cells) {
      for (const [dx, dy] of DIRS) {
        const k = `${x + dx},${y + dy}`;
        if (!taken.has(k)) frontier.push([x + dx, y + dy]);
      }
    }
    const pick = frontier[Math.floor(rnd() * frontier.length)];
    taken.add(`${pick[0]},${pick[1]}`);
    cells.push(pick);
  }
  let out = cells;
  const turns = Math.floor(rnd() * 4);
  for (let i = 0; i < turns; i++) out = out.map(([x, y]) => [-y, x]);
  if (rnd() < 0.5) out = out.map(([x, y]) => [-x, y]);
  return normalize(out);
}
