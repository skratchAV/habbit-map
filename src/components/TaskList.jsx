import styles from './TaskList.module.css';

export default function TaskList({ items, checked, onToggle, onRemove, empty, center = false }) {
  if (!items.length) return <p className={center ? `${styles.empty} ${styles.center}` : styles.empty}>{empty}</p>;
  return (
    <ul className={styles.list}>
      {items.map((it) => (
        <li key={it.id} className={styles.item}>
          <label className={checked ? `${styles.label} ${styles.done}` : styles.label}>
            <input type="checkbox" checked={checked} onChange={() => onToggle(it.id)} />
            <span>{it.text}</span>
          </label>
          <button className={styles.remove} type="button" aria-label={`Удалить «${it.text}»`} onClick={() => onRemove(it.id)}>×</button>
        </li>
      ))}
    </ul>
  );
}
