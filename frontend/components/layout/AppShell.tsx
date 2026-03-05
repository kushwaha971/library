import { ReactNode } from 'react';
import { BottomTabs } from './BottomTabs';
import { TopBar } from './TopBar';
import { InstallAppPrompt } from '@/components/pwa/InstallAppPrompt';

interface AppShellProps {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}

export const AppShell = ({ title, action, children }: AppShellProps) => {
  return (
    <div className="min-h-full pb-28">
      <TopBar title={title} action={action} />
      <main className="mx-auto max-w-5xl px-4 py-4 page-enter">{children}</main>
      <InstallAppPrompt />
      <BottomTabs />
    </div>
  );
};
