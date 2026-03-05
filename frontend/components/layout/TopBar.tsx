import { ReactNode } from 'react';

interface TopBarProps {
  title: string;
  action?: ReactNode;
}

export const TopBar = ({ title, action }: TopBarProps) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/80 bg-white/80 backdrop-blur">
      <div className="mx-auto flex h-[64px] max-w-5xl items-center justify-between px-4">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {action ? <div>{action}</div> : <div />}
      </div>
    </header>
  );
};
