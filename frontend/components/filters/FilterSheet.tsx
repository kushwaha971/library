import { BottomSheet } from '@/components/common/BottomSheet';
import { Chip } from '@/components/common/Chip';
import { Toggle } from '@/components/common/Toggle';
import { DUE_STATUS_LABELS, DUE_STATUS_ORDER } from '@/services/dueStatus';
import { StudentsFilterState } from '@/store/slices/studentsSlice';

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  filters: StudentsFilterState;
  onChange: (next: StudentsFilterState) => void;
  onApply: () => void;
  onReset: () => void;
}

const toggleListValue = (list: string[], value: string): string[] => {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
};

export const FilterSheet = ({ open, onClose, filters, onChange, onApply, onReset }: FilterSheetProps) => {
  return (
    <BottomSheet open={open} onClose={onClose} title="Filters">
      <div className="space-y-4">
        <section className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Timing</p>
          <div className="flex flex-wrap gap-2">
            {['fulltime', 'morning', 'noon'].map((timing) => (
              <Chip
                key={timing}
                active={filters.timing.includes(timing)}
                onClick={() => onChange({ ...filters, timing: toggleListValue(filters.timing, timing) })}
              >
                {timing}
              </Chip>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Due Status</p>
          <div className="flex flex-wrap gap-2">
            {DUE_STATUS_ORDER.map((status) => (
              <Chip
                key={status}
                active={filters.dueStatus.includes(status)}
                onClick={() => onChange({ ...filters, dueStatus: toggleListValue(filters.dueStatus, status) })}
              >
                {DUE_STATUS_LABELS[status]}
              </Chip>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Seat Status</p>
          <div className="flex flex-wrap gap-2">
            <Chip
              active={filters.seatStatus === 'occupied'}
              onClick={() => onChange({ ...filters, seatStatus: filters.seatStatus === 'occupied' ? undefined : 'occupied' })}
            >
              Occupied
            </Chip>
            <Chip
              active={filters.seatStatus === 'available'}
              onClick={() => onChange({ ...filters, seatStatus: filters.seatStatus === 'available' ? undefined : 'available' })}
            >
              No Seat
            </Chip>
          </div>
        </section>

        <Toggle
          checked={filters.unpaidOnly}
          onChange={(value) => onChange({ ...filters, unpaidOnly: value })}
          label="Unpaid only"
        />

        <section className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Due From</label>
            <input
              type="date"
              value={filters.dueDateFrom ?? ''}
              onChange={(event) => onChange({ ...filters, dueDateFrom: event.target.value || undefined })}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Due To</label>
            <input
              type="date"
              value={filters.dueDateTo ?? ''}
              onChange={(event) => onChange({ ...filters, dueDateTo: event.target.value || undefined })}
              className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
            />
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            className="min-h-[44px] rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            onClick={onReset}
          >
            Reset
          </button>
          <button
            type="button"
            className="min-h-[44px] rounded-xl bg-brand-500 text-sm font-semibold text-white"
            onClick={onApply}
          >
            Apply
          </button>
        </div>
      </div>
    </BottomSheet>
  );
};
