/* Small inline icons for the side panel. Stroke icons follow currentColor. */
const base = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const CalendarIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <rect x="3" y="4.5" width="18" height="16.5" rx="3.5" />
    <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
    <g fill="currentColor" stroke="none">
      <circle cx="8" cy="13.5" r="1.1" /><circle cx="12" cy="13.5" r="1.1" /><circle cx="16" cy="13.5" r="1.1" />
      <circle cx="8" cy="17.3" r="1.1" /><circle cx="12" cy="17.3" r="1.1" /><circle cx="16" cy="17.3" r="1.1" />
    </g>
  </svg>
);

export const HistoryIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6" />
    <path d="M3 3.5V8h4.5" />
    <path d="M12 7.5V12l3 2" />
  </svg>
);

export const DoneIcon = (p) => (
  <svg viewBox="0 0 24 24" aria-hidden {...p}>
    <circle cx="12" cy="12" r="11" fill="var(--ok)" />
    <path d="m7 12.3 3.3 3.2L17 8.8" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const PlusIcon = (p) => (
  <svg viewBox="0 0 24 24" aria-hidden {...p}>
    <circle cx="12" cy="12" r="11" fill="var(--acc)" />
    <path d="M12 7v10M7 12h10" stroke="var(--on-acc)" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const BulbIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth="1.8" {...p}>
    <path d="M9 18h6M10 21h4" />
    <path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
  </svg>
);

export const InfoIcon = (p) => (
  <svg viewBox="0 0 24 24" aria-hidden {...p}>
    <circle cx="12" cy="12" r="10" fill="currentColor" />
    <path d="M12 11v6" stroke="var(--card)" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="12" cy="7.6" r="1.3" fill="var(--card)" />
  </svg>
);

export const CheckIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} strokeWidth="2.6" {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
);

export const RefreshIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M20 11a8 8 0 0 0-14.3-4.5L4 8.5" /><path d="M4 3.5v5h5" />
    <path d="M4 13a8 8 0 0 0 14.3 4.5l1.7-2" /><path d="M20 20.5v-5h-5" />
  </svg>
);

export const PlayIcon = (p) => (
  <svg viewBox="0 0 24 24" aria-hidden {...p}><path d="M7 4.5v15l12-7.5z" fill="currentColor" /></svg>
);

export const SunIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4" />
  </svg>
);

export const MoonIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
  </svg>
);

export const BackIcon = (p) => (
  <svg viewBox="0 0 24 24" {...base} {...p}><path d="M15 5l-7 7 7 7" /></svg>
);

export const Trophy = (p) => (
  <svg viewBox="0 0 64 64" aria-hidden {...p}>
    <g stroke="#f5b21b" strokeWidth="2.6" strokeLinecap="round">
      <path d="M10 10l4 4M54 10l-4 4M32 3v5M6 22h4M54 22h4" />
    </g>
    <path d="M20 18h-6a7 7 0 0 0 7 9M44 18h6a7 7 0 0 1-7 9" fill="none" stroke="#e39a10" strokeWidth="3.4" strokeLinecap="round" />
    <path d="M19 13h26v10a13 13 0 0 1-26 0z" fill="#fbbf24" />
    <path d="M38 13h7v10a13 13 0 0 1-9.3 12.5C38 32 38 27 38 13z" fill="#f59e0b" />
    <path d="M28.5 35h7v8h-7z" fill="#f59e0b" />
    <path d="M23 43h18l2 7H21z" fill="#fbbf24" />
    <rect x="18" y="50" width="28" height="7" rx="2" fill="#e38d0b" />
  </svg>
);
