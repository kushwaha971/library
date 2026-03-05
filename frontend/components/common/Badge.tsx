import { ReactNode } from 'react';

type Tone = 'green' | 'warn' | 'red' | 'neutral';

const toneClasses: Record<Tone, string> = {
  green: 'bg-brand-50 text-brand-700 border-brand-100',
  warn: 'bg-accent-100 text-accent-700 border-accent-100',
  red: 'bg-red-50 text-red-700 border-red-100',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200'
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
