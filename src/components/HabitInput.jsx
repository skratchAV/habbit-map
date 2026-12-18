import { useId, useMemo, useRef, useState } from 'react';
import styles from './HabitInput.module.css';
import { norm } from '../lib/date.js';
import { PlusIcon } from './Icons.jsx';

/**
 * Text field with a dropdown of every habit entered before (unique) and
 * search over them. Enter adds what is typed (a new habit if unknown),
 * arrows pick from the list, a click adds the habit at once.
 */
export default function HabitInput({ habits, inToday, onAdd }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(-1);
  const listId = useId();
  const inputRef = useRef(null);

  const query = norm(q);
  const options = useMemo(
    () => habits
      .filter((h) => !query || norm(h).includes(query))
      .sort((a, b) => a.localeCompare(b, 'ru')),
    [habits, query],
  );
  const exact = habits.some((h) => norm(h) === query);
  const isNew = query && !exact;

  const add = (text) => {
    if (!norm(text)) return;
    onAdd(text);
    setQ('');
    setHi(-1);
    inputRef.current?.focus();
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setHi((i) => Math.min(options.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi((i) => Math.max(-1, i - 1)); }
    else if (e.key === 'Escape') { setOpen(false); setHi(-1); }
    else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      add(hi >= 0 && options[hi] ? options[hi] : q);
    }
  };

  const showList = open && (options.length > 0 || isNew);

  return (
    <div className={styles.wrap}>
      <PlusIcon className={styles.plus} />
      <input
        ref={inputRef}
        id="habit-input"
        className={styles.input}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={hi >= 0 ? `${listId}-${hi}` : undefined}
        placeholder={habits.length ? 'Найти привычку или вписать новую' : 'Впишите привычку и нажмите Enter'}
        autoComplete="off"
        enterKeyHint="done"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setHi(-1); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {showList && (
        <ul id={listId} role="listbox" className={styles.list}>
          {isNew && (
            <li
              role="option"
              aria-selected={hi === -1}
              className={`${styles.opt} ${styles.create}`}
              onMouseDown={(e) => { e.preventDefault(); add(q); }}
            >
              Новая привычка: <b>{q.trim()}</b> <kbd>Enter</kbd>
            </li>
          )}
          {options.map((h, i) => {
            const taken = inToday.has(norm(h));
            return (
              <li
                key={h}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={hi === i}
                aria-disabled={taken}
                className={`${styles.opt} ${hi === i ? styles.hi : ''} ${taken ? styles.taken : ''}`}
                onMouseDown={(e) => { e.preventDefault(); if (!taken) add(h); }}
                onMouseEnter={() => setHi(i)}
              >
                <span>{h}</span>
                {taken && <small>уже в списке</small>}
              </li>
            );
          })}
          {query && !options.length && !isNew && <li className={styles.opt}>Ничего не найдено</li>}
        </ul>
      )}
    </div>
  );
}
