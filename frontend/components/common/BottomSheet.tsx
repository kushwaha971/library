import { ReactNode } from 'react';

interface BottomSheetProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export const BottomSheet = ({ open, title, onClose, children }: BottomSheetProps) => {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-slate-900/45">
      <button className="absolute inset-0" onClick={onClose} aria-label="Close sheet" />
      <div className="relative max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-white p-4 pb-8 dark:bg-slate-950">
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-slate-300 dark:bg-slate-700" />
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl px-3 text-sm font-semibold text-slate-600 active:bg-slate-100 dark:text-slate-300 dark:active:bg-slate-900"
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};
