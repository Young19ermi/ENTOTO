import { useCallback, useEffect, useState } from 'react';
type Theme = 'light' | 'dark';
const sysDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
const read = (): Theme => { try { const t = localStorage.getItem('theme'); if (t === 'dark' || t === 'light') return t; } catch {} return sysDark() ? 'dark' : 'light'; };

/** next-themes-style hook: class="dark" on <html>, persisted, follows system until the user chooses. */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(read);
  const apply = (t: Theme) => document.documentElement.classList.toggle('dark', t === 'dark');
  useEffect(() => { apply(theme); }, [theme]);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const h = () => { try { if (localStorage.getItem('theme')) return; } catch {} setThemeState(mq.matches ? 'dark' : 'light'); };
    mq.addEventListener('change', h); return () => mq.removeEventListener('change', h);
  }, []);
  const setTheme = useCallback((t: Theme) => { try { localStorage.setItem('theme', t); } catch {} setThemeState(t); }, []);
  return { theme, setTheme };
}
