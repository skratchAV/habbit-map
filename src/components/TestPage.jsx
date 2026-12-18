import { useState } from 'react';
import styles from '../App.module.css';
import { addItem, emptyState, endDay } from '../lib/day.js';
import { humanDay, localDay } from '../lib/date.js';
import { BackIcon, InfoIcon, PlayIcon, RefreshIcon } from './Icons.jsx';

const SAMPLE = [
  ['Зарядка', 0.9], ['Чтение 20 минут', 0.8], ['Вода 2 литра', 0.75], ['Медитация', 0.55],
  ['Прогулка', 0.45], ['Английский', 0.4], ['Без сахара', 0.3], ['Сон до 23:00', 0.25], ['Растяжка', 0.15],
];

/** Map page path for links back from …/test (keeps a sub-folder deploy working). */
const mapHref = () => (window.location.hash === '#/test' ? window.location.pathname : window.location.pathname.replace(/test\/?$/, ''));

/** Test tools: shift the date, fill 14 sample days, wipe everything. */
export default function TestPage({ state: s, update, newId, themeBtn }) {
  const [armed, setArmed] = useState(0);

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
    <main className={styles.testMain}>
      <div className={styles.testTop}>
        <a className={styles.back} href={mapHref()}><BackIcon />К карте</a>
        {themeBtn}
      </div>
      <div className={styles.side}>
        <section className={styles.card}>
          <header className={styles.cardHead}>
            <h2 className={styles.h2}>Тестовый режим</h2>
            <small className={styles.aside}>{humanDay(localDay(s.offset))}</small>
          </header>
          <div className={styles.testTools}>
            <button className={styles.mini} type="button" onClick={() => update((p) => ({ ...p, offset: p.offset + 1 }))}>
              <PlayIcon />Перейти к следующему дню
            </button>
            <button className={styles.mini} type="button" onClick={demo}>
              Пример за 14 дней (заменит данные)
            </button>
            <button className={`${styles.mini} ${armed ? styles.danger : ''}`} type="button" onClick={reset}>
              <RefreshIcon />{armed ? 'Точно стереть? Нажмите ещё раз' : 'Стереть всё'}
            </button>
          </div>
          <p className={styles.note}>
            <InfoIcon className={styles.noteIcon} />
            {s.offset > 0 ? `Сдвиг дат: +${s.offset} дн. ` : ''}
            Изменения сохраняются в те же данные, что и на карте.
          </p>
        </section>
      </div>
    </main>
  );
}
