import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext.jsx';

export default function ThemeToggle({ showLabel = false, className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to Pure Black Dark Mode'}
      className={`inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-white/[0.04] hover:border-[#2563EB] dark:hover:border-[#3B82F6] text-[#111827] dark:text-white transition-colors cursor-pointer ${
        showLabel ? 'px-3.5 py-2 min-h-[40px] text-sm font-medium' : 'w-10 h-10'
      } ${className}`}
    >
      {isDark ? (
        <Sun size={17} className="text-[#F59E0B] shrink-0" />
      ) : (
        <Moon size={17} className="text-[#2563EB] shrink-0" />
      )}
      {showLabel && (
        <span className="whitespace-nowrap">
          {isDark ? 'Light Mode' : 'Dark Mode'}
        </span>
      )}
    </button>
  );
}
