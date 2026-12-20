import { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';
import { applyTheme, getInitialTheme } from '../../lib/theme.js';

export default function ThemeToggle({ className = '' }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-border bg-surface text-muted hover:text-foreground hover:bg-surface-subtle transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 ${className}`}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
    </button>
  );
}
