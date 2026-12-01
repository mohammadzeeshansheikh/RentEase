import { useEffect, useState } from 'react';

export default function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  accentClass = 'text-[#2563EB] dark:text-[#3B82F6]',
}) {
  const numericTarget = typeof value === 'number' ? value : null;
  const [displayValue, setDisplayValue] = useState(numericTarget ?? value);

  useEffect(() => {
    if (numericTarget === null) {
      setDisplayValue(value);
      return undefined;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || numericTarget === 0) {
      setDisplayValue(numericTarget);
      return undefined;
    }

    let rafId = 0;
    const duration = 420;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(numericTarget * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [numericTarget, value]);

  return (
    <div className="glass-card rounded-2xl p-5 flex items-start justify-between gap-4 animate-slide-up">
      <div className="space-y-1 min-w-0">
        <p className="text-xs font-medium text-[#6B7280] dark:text-[#737373] truncate">
          {label}
        </p>
        <p className="font-display text-2xl sm:text-3xl font-bold tabular-nums text-[#101828] dark:text-white">
          {displayValue}
        </p>
        {subtitle && (
          <p className="text-xs text-[#4B5563] dark:text-[#A3A3A3] truncate">{subtitle}</p>
        )}
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-xl bg-black/5 dark:bg-white/5 shrink-0 ${accentClass}`}>
          <Icon size={20} />
        </div>
      )}
    </div>
  );
}
