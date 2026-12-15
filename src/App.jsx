import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './App.module.css';
import Board from './components/Board.jsx';
import HabitInput from './components/HabitInput.jsx';
import TaskList from './components/TaskList.jsx';
import { loadState, saveState } from './lib/storage.js';
import { addItem, emptyState, endDay } from './lib/day.js';
import { addDays, humanDay, localDay, norm } from './lib/date.js';
import { colorFor } from './lib/colors.js';

let seq = 0;
const newId = () => Date.now().toString(36) + (seq++).toString(36);
const plural = (n, one, few, many) => {
  const a = n % 10; const b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};

const SAMPLE = [
  ['Зарядка', 0.9], ['Чтение 20 минут', 0.8], ['Вода 2 литра', 0.75], ['Медитация', 0.55],
  ['Прогулка', 0.45], ['Английский', 0.4], ['Без сахара', 0.3], ['Сон до 23:00', 0.25], ['Растяжка', 0.15],
];

export default function App() {
  const [s, setS] = useState(null);
  const [, tick] = useState(0);
  const [armed, setArmed] = useState(0);
  const [online, setOnline] = useState(() => navigator.onLine);
  const loaded = useRef(false);

  useEffect(() => { loadState().then((st) => { setS(st); }); }, []);
  useEffect(() => {
    if (!s) return undefined;
    if (!loaded.current) { loaded.current = true; return undefined; }
    const t = setTimeout(() => saveState(s), 300);
    return () => clearTimeout(t);
  }, [s]);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  useEffect(() => { const i = setInterval(() => tick((n) => n + 1), 60000); return () => clearInterval(i); }, []);

  const today = s ? localDay(s.offset) : '';
  const inToday = useMemo(() => new Set(s ? [...s.todo, ...s.done].map((i) => norm(i.text)) : []), [s]);

  if (!s) return <p className={styles.loading}>Загрузка карты привычек…</p>;

  const update = (fn) => setS((prev) => fn(prev));
  const toggle = (id, toDone) => update((p) => {
    const from = toDone ? p.todo : p.done;
    const item = from.find((i) => i.id === id);
    if (!item) return p;
    const rest = from.filter((i) => i.id !== id);
    return toDone ? { ...p, todo: rest, done: [...p.done, item] } : { ...p, done: rest, todo: [...p.todo, item] };
  });
  const remove = (id) => update((p) => ({ ...p, todo: p.todo.filter((i) => i.id !== id), done: p.done.filter((i) => i.id !== id) }));

  const ended = s.lastEnd === today;
  const mapCells = s.cells.length + (s.active ? s.active.cells.length : 0);
  const streaks = Object.values(s.yesterday);
  const green = streaks.filter((n) => n >= 10).length;
  const best = streaks.length ? Math.max(...streaks) : 0;

  const lastKeys = Object.entries(s.yesterday).sort((a, b) => b[1] - a[1]);
  const nameOf = (k) => s.habits.find((h) => norm(h) === k) || k;
  const lastTitle = s.lastEnd === today ? 'Завершено сегодня' : s.lastEnd === addDays(today, -1) ? 'Вчера' : s.lastEnd ? `Последний день: ${humanDay(s.lastEnd)}` : '';
  const lastNote = s.lastEnd === addDays(today, -1)
    ? 'Нажмите на привычку, чтобы добавить её на сегодня. Выполните её сегодня, и серия продолжится.'
    : s.lastEnd === today
      ? 'День уже завершён. Завтра эти привычки продолжат серию.'
      : 'Был пропуск, поэтому серии начнутся заново. Нажмите на привычку, чтобы добавить её на сегодня.';

  const demo = () => update((p) => {
    let st = { ...emptyState(), offset: p.offset };
    for (let d = -14; d < 0; d++) {
      let next = st;
      for (const [name, w] of SAMPLE) if (Math.random() < w) next = addItem(next, name, newId());
      st = endDay({ ...next, done: next.todo, todo: [] }, localDay(p.offset, d));
    }
    return st;
  });
  const reset = () => {
    if (Date.now() - armed > 4000) { setArmed(Date.now()); return; }
    setArmed(0);
    update((p) => ({ ...emptyState(), offset: p.offset }));
  };

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>Карта привычек</h1>
        {!online && <span className={styles.offline}>Нет сети — всё сохраняется на устройстве</span>}
        <div className={styles.stats}>
          <span><b>{mapCells}</b>{plural(mapCells, 'клетка', 'клетки', 'клеток')}</span>
          <span><b>{s.habits.length}</b>{plural(s.habits.length, 'привычка', 'привычки', 'привычек')}</span>
          <span><b>{best}</b>лучшая серия, дн.</span>
          <span><b>{green}</b>зелёных (10+ дней)</span>
        </div>
      </header>
      <main className={styles.main}>
        <Board
          cells={s.cells}
          active={s.active}
          onMove={(cells) => update((p) => ({ ...p, active: { ...p.active, cells } }))}
        />
        <div className={styles.side}>
          <section className={styles.card}>
            <h2 className={styles.h2}>Сегодня <small>{humanDay(today)}</small></h2>
            <HabitInput
              habits={s.habits}
              inToday={inToday}
              onAdd={(text) => update((p) => addItem(p, text, newId()))}
            />
            <TaskList
              items={s.todo}
              checked={false}
              onToggle={(id) => toggle(id, true)}
              onRemove={remove}
              empty="Список пуст. Выберите привычку из списка или впишите новую."
            />
          </section>
          {lastKeys.length > 0 && (
            <section className={styles.card}>
              <h2 className={styles.h2}>{lastTitle} <small>серия, дней подряд</small></h2>
              <div className={styles.chips}>
                {lastKeys.map(([k, n]) => {
                  const taken = inToday.has(k);
                  return (
                    <button
                      key={k}
                      type="button"
                      className={styles.chip}
                      disabled={taken}
                      title={taken ? 'Уже в списке на сегодня' : 'Добавить на сегодня'}
                      onClick={() => update((p) => addItem(p, nameOf(k), newId()))}
                    >
                      <span className={styles.dot} style={{ background: colorFor(n) }} />
                      {nameOf(k)} <b>{n}</b>
                    </button>
                  );
                })}
              </div>
              <p className={styles.note}>{lastNote}</p>
            </section>
          )}
          <section className={styles.card}>
            <h2 className={styles.h2}>
              Выполнено
              {s.done.length > 0 && <small>{s.done.length} {plural(s.done.length, 'пункт', 'пункта', 'пунктов')}</small>}
            </h2>
            <TaskList
              items={s.done}
              checked
              onToggle={(id) => toggle(id, false)}
              onRemove={remove}
              empty="Отметьте пункт галочкой, и он появится здесь."
            />
            <button className={styles.endBtn} type="button" disabled={ended} onClick={() => update((p) => endDay(p, today))}>
              {ended ? 'День завершён' : 'Завершить день'}
            </button>
            <p className={styles.note}>
              {ended
                ? 'Следующее завершение будет доступно завтра. Отмеченное сейчас попадёт в карту завтра.'
                : s.done.length
                  ? `Выполненное станет случайной фигурой из ${s.done.length} ${plural(s.done.length, 'клетки', 'клеток', 'клеток')}. Привычки, выполненные и вчера, станут ближе к зелёному, остальные будут красными.`
                  : 'Можно завершить день и без отметок: новая фигура просто прирастёт к карте.'}
            </p>
          </section>
          <details className={styles.dev}>
            <summary>Тестовый режим</summary>
            <div className={styles.devTools}>
              <button className={styles.mini} type="button" onClick={() => update((p) => ({ ...p, offset: p.offset + 1 }))}>
                Перейти к следующему дню
              </button>
              <button className={styles.mini} type="button" onClick={demo}>Пример за 14 дней (заменит данные)</button>
              <button className={styles.mini} type="button" onClick={reset}>
                {armed ? 'Точно стереть? Нажмите ещё раз' : 'Стереть всё'}
              </button>
            </div>
            {s.offset > 0 && <p className={styles.note}>Сдвиг дат: +{s.offset} дн.</p>}
          </details>
        </div>
      </main>
    </>
  );
}
