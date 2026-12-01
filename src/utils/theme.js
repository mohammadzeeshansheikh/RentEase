export const THEME_STORAGE_KEY = 'rentease-theme';

export const THEME_TOKENS = {
  light: {
    name: 'Light',
    mainBackground: '#F5F7FA',
    secondaryBackground: '#F4F7FB',
    cardBackground: '#FFFFFF',
    glassBackground: 'rgba(255, 255, 255, 0.78)',
    primaryText: '#111827',
    secondaryText: '#4B5563',
    accent: '#2563EB',
  },
  dark: {
    name: 'Pure Black OLED',
    mainBackground: '#000000',
    secondaryBackground: '#050505',
    cardBackground: '#0A0A0A',
    glassBackground: 'rgba(255, 255, 255, 0.04)',
    primaryText: '#FFFFFF',
    secondaryText: '#A3A3A3',
    accent: '#3B82F6',
  },
};

export function getInitialTheme() {
  if (typeof window === 'undefined') {
    return 'light';
  }
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
    const prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    return prefersDark ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(theme) {
  if (typeof document === 'undefined') {
    return;
  }
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors in restricted environments
  }
}
