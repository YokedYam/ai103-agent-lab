// Light / dark theme persistence. The actual color tokens live in styles.css
// under :root and :root[data-theme="dark"]; here we just track the choice and
// flip the data-theme attribute on <html>.
export type Theme = 'light' | 'dark';

const KEY = 'ai103-theme';

export function loadTheme(): Theme {
  try {
    const t = localStorage.getItem(KEY);
    if (t === 'dark' || t === 'light') return t;
  } catch {
    /* ignore */
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function saveTheme(t: Theme): void {
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* ignore */
  }
}

export function applyTheme(t: Theme): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = t;
  }
}
