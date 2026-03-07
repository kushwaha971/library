import { ReactNode } from 'react';
import { useTheme } from '@/components/theme/ThemeProvider';

interface TopBarProps {
  title: string;
  action?: ReactNode;
  onBack?: () => void;
}

export const TopBar = ({ title, action, onBack }: TopBarProps) => {
  const { resolved, theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 border-b border-white/80 bg-white/80 backdrop-blur dark:border-slate-700/80 dark:bg-slate-950/80">
      <div className="mx-auto flex h-[56px] max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-2">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Go back"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : null}
          <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {resolved && theme === 'dark' ? 'Light' : 'Dark'}
          </button>
          {action ? <div>{action}</div> : null}
        </div>
      </div>
    </header>
  );
};
