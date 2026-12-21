import { useState } from 'react';

const STORAGE_KEY = 'tripmate-theme';
type Theme = 'light' | 'dark';

/** The browser's own bar on phones. Same values as --background in app.css. */
const BAR_COLOR = { light: '#f5f8f9', dark: '#0b161a' };

/** index.html applies the saved theme before the first paint; this only reads and changes it. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'
  );

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', BAR_COLOR[next]);
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage can be blocked. The theme still changes for this visit.
    }
  };

  return { theme, toggle };
}
