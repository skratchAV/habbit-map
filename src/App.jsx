import { useEffect, useMemo, useRef, useState } from 'react';
import styles from './App.module.css';
import Board from './components/Board.jsx';
import HabitInput from './components/HabitInput.jsx';
import TaskList from './components/TaskList.jsx';
import TestPage from './components/TestPage.jsx';
import { BulbIcon, CalendarIcon, CheckIcon, DoneIcon, HistoryIcon, InfoIcon, MoonIcon, SunIcon, Trophy } from './components/Icons.jsx';
import { useTheme } from './lib/theme.js';
import { loadState, saveState } from './lib/storage.js';
import { addItem, endDay } from './lib/day.js';
import { addDays, humanDay, localDay, norm } from './lib/date.js';
import { colorFor } from './lib/colors.js';

let seq = 0;
const newId = () => Date.now().toString(36) + (seq++).toString(36);
const plural = (n, one, few, many) => {
  const a = n % 10; const b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};

/** The test page lives at …/test (or #/test where the host has no SPA fallback). */
const isTestRoute = () => /\/test\/?$/.test(window.location.pathname) || window.location.hash === '#/test';

export default function App() {
  const [s, setS] = useState(null);
  const [, tick] = useState(0);
  const { dark, toggle: toggleTheme } = useTheme();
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
  useEffect(() => {
    const i = setInterval(() => tick((n) => n + 1), 60000);
    const nav = () => tick((n) => n + 1);
    window.addEventListener('hashchange', nav);
    window.addEventListener('popstate', nav);
    return () => { clearInterval(i); window.removeEventListener('hashchange', nav); window.removeEventListener('popstate', nav); };
  }, []);

  const today = s ? localDay(s.offset) : '';
  const inToday = useMemo(() => new Set(s ? [...s.todo, ...s.done].map((i) => norm(i.text)) : []), [s]);

  if (!s) return <p className={styles.loading}>Загрузка карты привычек…</p>;

  const update = (fn) => setS((prev) => fn(prev));
  const themeBtn = (
    <button
      type="button"
      className={styles.themeBtn}
      onClick={toggleTheme}
      aria-label={dark ? 'Включить светлую тему' : 'Включить тёмную тему'}
      title={dark ? 'Светлая тема' : 'Тёмная тема'}
    >
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
  if (isTestRoute()) return <TestPage state={s} update={update} newId={newId} themeBtn={themeBtn} />;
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
          {themeBtn}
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
            <header className={styles.cardHead}>
              <CalendarIcon className={styles.headIcon} />
              <h2 className={styles.h2}>Сегодня</h2>
              <small className={styles.aside}>{humanDay(today)}</small>
            </header>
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
              empty={<><BulbIcon className={styles.noteIcon} />Список пуст. Выберите привычку из списка или впишите новую.</>}
            />
          </section>
          {lastKeys.length > 0 && (
            <section className={styles.card}>
              <header className={styles.cardHead}>
                <HistoryIcon className={styles.headIcon} />
                <h2 className={styles.h2}>{lastTitle}</h2>
                <small className={styles.aside}>серия, дней подряд</small>
              </header>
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
              <p className={styles.note}><InfoIcon className={styles.noteIcon} />{lastNote}</p>
            </section>
          )}
          <section className={styles.card}>
            <header className={styles.cardHead}>
              <DoneIcon className={styles.headIcon} />
              <h2 className={styles.h2}>Выполнено</h2>
              {s.done.length > 0 && <small className={styles.aside}>{s.done.length} {plural(s.done.length, 'пункт', 'пункта', 'пунктов')}</small>}
            </header>
            <TaskList
              items={s.done}
              checked
              onToggle={(id) => toggle(id, false)}
              onRemove={remove}
              empty="Отметьте пункт галочкой, и он появится здесь."
              center
            />
            <div className={styles.endRow}>
              <Trophy className={styles.trophy} />
              <button className={styles.endBtn} type="button" disabled={ended} onClick={() => update((p) => endDay(p, today))}>
                <CheckIcon />
                {ended ? 'День завершён' : 'Завершить день'}
              </button>
            </div>
            <p className={styles.note}>
              <InfoIcon className={styles.noteIcon} />
              {ended
                ? 'Следующее завершение будет доступно завтра. Отмеченное сейчас попадёт в карту завтра.'
                : s.done.length
                  ? `Выполненное станет случайной фигурой из ${s.done.length} ${plural(s.done.length, 'клетки', 'клеток', 'клеток')}. Привычки, выполненные и вчера, станут ближе к зелёному, остальные будут красными.`
                  : 'Можно завершить день и без отметок: новая фигура просто прирастёт к карте.'}
            </p>
          </section>
        </div>
      </main>
    </>
  );
}
