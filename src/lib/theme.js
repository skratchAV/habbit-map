import { useEffect, useState } from 'react';

const KEY = 'habitmap.theme';
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

/** The saved choice ('light' | 'dark'), or null to follow the system. */
function saved() {
  try { const t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : null; } catch { return null; }
}

function apply(theme) {
  const root = document.documentElement;
  if (theme) root.dataset.theme = theme; else delete root.dataset.theme;
  const dark = theme ? theme === 'dark' : media().matches;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0f1017' : '#f6f6fb');
}

/** Light/dark theme that follows the system until the user picks one. */
export function useTheme() {
  const [choice, setChoice] = useState(saved);
  const [systemDark, setSystemDark] = useState(() => media().matches);

  useEffect(() => {
    const m = media();
    const on = (e) => setSystemDark(e.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);

  useEffect(() => {
    apply(choice);
    try { if (choice) localStorage.setItem(KEY, choice); else localStorage.removeItem(KEY); } catch { /* private mode */ }
  }, [choice, systemDark]);

  const dark = choice ? choice === 'dark' : systemDark;
  return { dark, toggle: () => setChoice(dark ? 'light' : 'dark') };
}
