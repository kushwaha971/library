import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { removeToast, Toast } from '@/store/slices/uiSlice';

export const ToastContainer = () => {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector((state) => state.ui.toasts) as Toast[];

  useEffect(() => {
    if (toasts.length === 0) {
      return;
    }

    const timers = toasts.map((toast) =>
      window.setTimeout(() => {
        dispatch(removeToast(toast.id));
      }, 3000)
    );

    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
    };
  }, [dispatch, toasts]);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-20 z-[70] flex flex-col items-center gap-2 px-4">
      {toasts.map((toast) => {
        const toneClass =
          toast.tone === 'error'
            ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-500/30 dark:bg-red-500/15 dark:text-red-100'
            : toast.tone === 'warning'
              ? 'border-accent-100 bg-accent-100 text-accent-700 dark:border-accent-500/30 dark:bg-accent-500/15 dark:text-amber-100'
              : 'border-brand-100 bg-brand-50 text-brand-700 dark:border-brand-500/30 dark:bg-brand-500/15 dark:text-brand-100';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto w-full max-w-sm rounded-2xl border px-4 py-3 shadow-card ${toneClass}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">{toast.title}</p>
                {toast.message ? <p className="text-xs opacity-90">{toast.message}</p> : null}
              </div>
              <button
                type="button"
                aria-label="Close"
                className="rounded-md px-1 text-lg leading-none opacity-80 hover:opacity-100"
                onClick={() => dispatch(removeToast(toast.id))}
              >
                ×
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
