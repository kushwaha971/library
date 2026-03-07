import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card = ({ children, className = '', onClick }: CardProps) => {
  const clickableClass = onClick ? 'cursor-pointer active:scale-[0.99]' : '';

  return (
    <div
      onClick={onClick}
      className={`rounded-xl2 border border-white/70 bg-white/90 p-3 shadow-card transition dark:border-slate-700/70 dark:bg-slate-900/85 ${clickableClass} ${className}`}
    >
      {children}
    </div>
  );
};
