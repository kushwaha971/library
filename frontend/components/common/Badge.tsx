import { ReactNode } from 'react';

type Tone = 'green' | 'warn' | 'red' | 'neutral';

const toneClasses: Record<Tone, string> = {
  green: 'bg-brand-50 text-brand-700 border-brand-100 dark:bg-brand-500/15 dark:text-brand-100 dark:border-brand-500/30',
  warn: 'bg-accent-100 text-accent-700 border-accent-100 dark:bg-accent-500/15 dark:text-amber-100 dark:border-accent-500/30',
  red: 'bg-red-50 text-red-700 border-red-100 dark:bg-red-500/15 dark:text-red-100 dark:border-red-500/30',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700'
};

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
}

export const Badge = ({ tone = 'neutral', children }: BadgeProps) => (
  <span className={`inline-flex min-h-[28px] items-center rounded-full border px-3 text-xs font-semibold ${toneClasses[tone]}`}>
    {children}
  </span>
);
