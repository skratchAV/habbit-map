import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styles from './Board.module.css';
import {
  boardBox, center, isValid, nearestValid, occupied, outlinePath, rotate, shift,
} from '../lib/placement.js';

const ZMIN = 0.5;
const ZMAX = 6;
const clamp = (z) => Math.min(ZMAX, Math.max(ZMIN, z));
const GAP = 0.05;

function Cells({ cells }) {
  return cells.map(([x, y, color]) => (
    <rect key={`${x},${y}`} x={x + GAP} y={y + GAP} width={1 - 2 * GAP} height={1 - 2 * GAP} rx={0.14} fill={color} />
  ));
}

/**
 * The map. Fixed cells are one merged shape; the active piece can be dragged
 * (snaps to the nearest free spot touching the map) and rotated. The view can
 * be zoomed with buttons, the wheel, +/- keys or a pinch, and panned by
 * dragging the empty board.
 */
export default function Board({ cells, active, onMove }) {
  const svgRef = useRef(null);
  const [view, setView] = useState({ z: 1, px: 0, py: 0 });
  const [drag, setDrag] = useState(null);
  const g = useRef({ pointers: new Map(), mode: null });

  const all = useMemo(() => (active ? cells.concat(active.cells) : cells), [cells, active]);
  const box = useMemo(() => boardBox(all), [all]);
  const occ = useMemo(() => occupied(cells), [cells]);

  const vbN = box.n / view.z;
  const vbX = box.x + box.n / 2 - vbN / 2 + view.px;
  const vbY = box.y + box.n / 2 - vbN / 2 + view.py;
  const vb = useRef({});
  vb.current = { vbN, vbX, vbY, box };

  const toGrid = (clientX, clientY) => {
    const svg = svgRef.current;
    const p = svg.createSVGPoint();
    p.x = clientX; p.y = clientY;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  };

  /** Zoom by `factor`, keeping grid point (gx, gy) under the same spot. */
  const zoomAt = useCallback((factor, gx, gy) => {
    setView((v) => {
      const { box: b, vbN: n, vbX: x, vbY: y } = vb.current;
      const z = clamp(v.z * factor);
      const nN = b.n / z;
      const cx = gx ?? x + n / 2;
      const cy = gy ?? y + n / 2;
      const nx = cx - ((cx - x) / n) * nN;
      const ny = cy - ((cy - y) / n) * nN;
      return { z, px: nx - (b.x + b.n / 2 - nN / 2), py: ny - (b.y + b.n / 2 - nN / 2) };
    });
  }, []);

  const commit = useCallback((moved) => {
    if (isValid(moved, occ)) onMove(moved);
    else { const [cx, cy] = center(moved); onMove(nearestValid(moved, occ, cx, cy)); }
  }, [occ, onMove]);

  const doRotate = useCallback(() => {
    if (!active) return;
    const r = rotate(active.cells);
    commit(r);
  }, [active, commit]);

  const nudge = useCallback((dx, dy) => {
    if (!active) return;
    for (let k = 1; k <= 4; k++) {
      const m = shift(active.cells, dx * k, dy * k);
      if (isValid(m, occ)) { onMove(m); return; }
    }
  }, [active, occ, onMove]);

  // wheel zoom needs a non-passive listener
  useEffect(() => {
    const svg = svgRef.current;
    const onWheel = (e) => {
      e.preventDefault();
      const p = toGrid(e.clientX, e.clientY);
      zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
    };
    svg.addEventListener('wheel', onWheel, { passive: false });
    return () => svg.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, select, textarea')) return;
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (dir && active) { e.preventDefault(); nudge(...dir); }
      else if ('rRкК'.includes(e.key) && e.key.length === 1 && active) { e.preventDefault(); doRotate(); }
      else if (e.key === '+' || e.key === '=') zoomAt(1.25);
      else if (e.key === '-' || e.key === '_') zoomAt(0.8);
      else if (e.key === '0') setView({ z: 1, px: 0, py: 0 });
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, nudge, doRotate, zoomAt]);

  const onPointerDown = (e) => {
    const s = g.current;
    svgRef.current.setPointerCapture(e.pointerId);
    s.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (s.pointers.size === 2) {
      const [a, b] = [...s.pointers.values()];
      const mid = toGrid((a.x + b.x) / 2, (a.y + b.y) / 2);
      s.mode = 'pinch';
      s.dist = Math.hypot(a.x - b.x, a.y - b.y);
      s.mid = mid;
      setDrag(null);
      return;
    }
    if (s.pointers.size > 2) return;
    const p = toGrid(e.clientX, e.clientY);
    if (active && e.target.closest('[data-active]')) {
      s.mode = 'piece';
      s.start = p;
      setDrag({ dx: 0, dy: 0, bad: false });
    } else {
      s.mode = 'pan';
      s.start = { x: e.clientX, y: e.clientY, px: view.px, py: view.py };
    }
    e.preventDefault();
  };

  const onPointerMove = (e) => {
    const s = g.current;
    if (!s.pointers.has(e.pointerId)) return;
    s.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (s.mode === 'pinch' && s.pointers.size >= 2) {
      const [a, b] = [...s.pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (s.dist > 0) zoomAt(d / s.dist, s.mid.x, s.mid.y);
      s.dist = d;
    } else if (s.mode === 'piece') {
      const p = toGrid(e.clientX, e.clientY);
      const dx = Math.round(p.x - s.start.x);
      const dy = Math.round(p.y - s.start.y);
      setDrag((d) => (d && d.dx === dx && d.dy === dy ? d : { dx, dy, bad: !isValid(shift(active.cells, dx, dy), occ) }));
    } else if (s.mode === 'pan') {
      const k = vb.current.vbN / svgRef.current.getBoundingClientRect().width;
      setView((v) => ({ ...v, px: s.start.px - (e.clientX - s.start.x) * k, py: s.start.py - (e.clientY - s.start.y) * k }));
    }
  };

  const onPointerUp = (e) => {
    const s = g.current;
    s.pointers.delete(e.pointerId);
    if (s.mode === 'piece' && drag && (drag.dx || drag.dy)) commit(shift(active.cells, drag.dx, drag.dy));
    if (s.mode === 'piece') setDrag(null);
    if (s.mode === 'pinch' && s.pointers.size === 1) {
      const [only] = [...s.pointers.values()];
      s.mode = 'pan';
      s.start = { x: only.x, y: only.y, px: view.px, py: view.py };
      return;
    }
    if (!s.pointers.size) s.mode = null;
  };

  const base = outlinePath(cells);
  const empty = !all.length;
  const pct = Math.round(view.z * 100);

  return (
    <div className={styles.board}>
      <div className={styles.frame}>
        <svg
          ref={svgRef}
          className={styles.svg}
          viewBox={`${vbX} ${vbY} ${vbN} ${vbN}`}
          role="img"
          aria-label="Карта привычек из квадратиков"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <defs>
            <pattern id="grid" width="1" height="1" patternUnits="userSpaceOnUse">
              <path d="M1 0H0V1" fill="none" stroke="var(--grid)" strokeWidth={Math.max(0.015, vbN / 450)} />
            </pattern>
          </defs>
          <rect x={vbX} y={vbY} width={vbN} height={vbN} fill="url(#grid)" />
          <g>
            <Cells cells={cells} />
            <path className={styles.outline} d={base} />
          </g>
          {active && (
            <g
              data-active
              className={`${styles.active} ${drag ? styles.dragging : ''} ${drag?.bad ? styles.bad : ''}`}
              transform={drag ? `translate(${drag.dx} ${drag.dy})` : undefined}
            >
              <Cells cells={active.cells} />
              <path className={styles.activeOutline} d={outlinePath(active.cells)} />
            </g>
          )}
          {empty && (
            <text x={vbX + vbN / 2} y={vbY + vbN / 2} className={styles.emptyText} fontSize={vbN / 22}>
              <tspan x={vbX + vbN / 2}>Отметьте выполненное и завершите день —</tspan>
              <tspan x={vbX + vbN / 2} dy="1.4em">здесь появится первая фигура</tspan>
            </text>
          )}
        </svg>
        <div className={styles.zoom}>
          <button type="button" aria-label="Приблизить" onClick={() => zoomAt(1.25)}>+</button>
          <button type="button" aria-label="Отдалить" onClick={() => zoomAt(0.8)}>−</button>
          <button type="button" aria-label="Показать всю карту" className={styles.fit} onClick={() => setView({ z: 1, px: 0, py: 0 })}>
            {pct}%
          </button>
        </div>
      </div>
      <div className={styles.under}>
        <div className={styles.tools}>
          <button type="button" className={styles.btn} disabled={!active} onClick={doRotate}>Повернуть ↻</button>
          <span className={styles.hint}>
            {active
              ? 'Новая фигура в синей рамке: перетащите её к любому краю карты. Пустое поле двигается пальцем, масштаб — щипком или колесом.'
              : 'Новая фигура появится после завершения дня.'}
          </span>
        </div>
        <div className={styles.scale}><span>начало</span><i /><span>10+ дней подряд</span></div>
      </div>
    </div>
  );
}
