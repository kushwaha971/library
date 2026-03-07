import Link from 'next/link';
import { useRouter } from 'next/router';

const tabs = [
  { href: '/home', label: 'Home' },
  { href: '/seats', label: 'Seats' },
  { href: '/students', label: 'Students' },
  { href: '/alerts', label: 'Alerts' }
];

export const BottomTabs = () => {
  const router = useRouter();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-white/80 bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-6px_20px_rgba(15,23,32,0.08)] dark:border-slate-700/80 dark:bg-slate-950/95 dark:shadow-[0_-6px_24px_rgba(2,6,23,0.55)]">
      <div className="mx-auto grid max-w-5xl grid-cols-4 gap-2">
        {tabs.map((tab) => {
          const active = router.pathname === tab.href || router.pathname.startsWith(`${tab.href}/`);

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex min-h-[48px] items-center justify-center rounded-xl text-sm font-semibold transition ${
                active
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-100 text-slate-600 active:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:active:bg-slate-800'
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
