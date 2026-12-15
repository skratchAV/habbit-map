export const key = (x, y) => `${x},${y}`;

export function occupied(cells) {
  return new Set(cells.map((c) => key(c[0], c[1])));
}

export const shift = (cells, dx, dy) => cells.map(([x, y, ...r]) => [x + dx, y + dy, ...r]);

export function center(cells) {
  let x = 0;
  let y = 0;
  for (const c of cells) { x += c[0]; y += c[1]; }
  return [x / cells.length, y / cells.length];
}

/** No overlap, and touching the map by an edge (any spot is fine on an empty map). */
export function isValid(cells, occ) {
  if (cells.some(([x, y]) => occ.has(key(x, y)))) return false;
  if (!occ.size) return true;
  return cells.some(([x, y]) =>
    occ.has(key(x + 1, y)) || occ.has(key(x - 1, y)) || occ.has(key(x, y + 1)) || occ.has(key(x, y - 1)));
}

function contacts(cells, occ) {
  let n = 0;
  for (const [x, y] of cells) {
    for (const k of [key(x + 1, y), key(x - 1, y), key(x, y + 1), key(x, y - 1)]) if (occ.has(k)) n++;
  }
  return n;
}

/** Rotate 90° clockwise, keeping the piece where it was. */
export function rotate(cells) {
  const [cx, cy] = center(cells);
  const r = cells.map(([x, y, ...rest]) => [-y, x, ...rest]);
  const [rx, ry] = center(r);
  return shift(r, Math.round(cx - rx), Math.round(cy - ry));
}

/**
 * Closest valid spot for the piece to the target point (tx, ty),
 * trying the given rotations; extra contact with the map is preferred.
 */
export function nearestValid(cells, occ, tx, ty, rotations = [0]) {
  const shapes = [cells];
  for (let i = 1; i < 4; i++) shapes.push(rotate(shapes[i - 1]));
  const R = Math.ceil(Math.sqrt(occ.size)) + cells.length + 4;
  let best = null;
  let bestScore = Infinity;
  for (const ri of rotations) {
    const sh = shapes[ri];
    const [cx, cy] = center(sh);
    const bx = Math.round(tx - cx);
    const by = Math.round(ty - cy);
    for (let dx = -R; dx <= R; dx++) {
      for (let dy = -R; dy <= R; dy++) {
        const c = shift(sh, bx + dx, by + dy);
        if (!isValid(c, occ)) continue;
        const [px, py] = center(c);
        const score = Math.hypot(px - tx, py - ty) - contacts(c, occ) * 0.35;
        if (score < bestScore) { bestScore = score; best = c; }
      }
    }
  }
  return best || cells;
}

/** Place a new piece next to the map, as close to its middle as it fits. */
export function autoPlace(cells, mapCells) {
  if (!mapCells.length) return cells;
  const occ = occupied(mapCells);
  const [cx, cy] = center(mapCells);
  return nearestValid(cells, occ, cx, cy, [0, 1, 2, 3]);
}

/**
 * Square board in grid units: big enough that all cells cover at most 60%
 * of it, with a margin of two cells around the shape.
 */
export function boardBox(cells) {
  if (!cells.length) return { x: -4, y: -4, n: 9 };
  let x0 = Infinity; let y0 = Infinity; let x1 = -Infinity; let y1 = -Infinity;
  for (const [x, y] of cells) {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
    x1 = Math.max(x1, x + 1); y1 = Math.max(y1, y + 1);
  }
  const n = Math.max(8, Math.ceil(Math.sqrt(cells.length / 0.6)), x1 - x0 + 4, y1 - y0 + 4);
  return { x: (x0 + x1) / 2 - n / 2, y: (y0 + y1) / 2 - n / 2, n };
}

/** Outline path of a set of cells (only the outer edges). */
export function outlinePath(cells) {
  const s = occupied(cells);
  let d = '';
  for (const [x, y] of cells) {
    if (!s.has(key(x, y - 1))) d += `M${x} ${y}h1`;
    if (!s.has(key(x, y + 1))) d += `M${x} ${y + 1}h1`;
    if (!s.has(key(x - 1, y))) d += `M${x} ${y}v1`;
    if (!s.has(key(x + 1, y))) d += `M${x + 1} ${y}v1`;
  }
  return d;
}
