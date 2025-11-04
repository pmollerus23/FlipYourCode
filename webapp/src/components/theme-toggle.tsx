import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../theme/ThemeProvider';

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const dark = resolvedTheme === 'dark';
  return (
    <button
      onClick={toggleTheme}
      className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-soft bg-card hover:bg-black/5 dark:hover:bg-white/10 transition-colors shadow-sm"
      aria-label="Toggle theme"
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
