import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { Seat, SeatOccupant, Timing } from '@/types/domain';

interface SeatCardProps {
  seat: Seat;
  onAssign?: (seat: Seat) => void;
  onAssignShift?: (seat: Seat, shift: Timing) => void;
  onMove?: (seat: Seat, occupant: SeatOccupant) => void;
  onVacate?: (seat: Seat, occupant: SeatOccupant) => void;
}

const toneBySeatStatus = (status: Seat['status']): 'green' | 'warn' | 'red' => {
  if (status === 'available') {
    return 'green';
  }

  if (status === 'partial') {
    return 'warn';
  }

  return 'red';
};

const toneByDueStatus = (status: string): 'green' | 'warn' | 'red' => {
  if (status === 'green') {
    return 'green';
  }

  if (status === 'warn') {
    return 'warn';
  }

  return 'red';
};

const timingLabel: Record<Timing, string> = {
  fulltime: 'Full Time',
  morning: 'Morning',
  noon: 'Noon'
};

const availabilityLabels = (seat: Seat): string[] => {
  return (Object.entries(seat.availability) as Array<[Timing, boolean]>)
    .filter(([, available]) => available)
    .map(([timing]) => timingLabel[timing]);
};

const availableTimings = (seat: Seat): Timing[] => {
  return (Object.entries(seat.availability) as Array<[Timing, boolean]>)
    .filter(([, available]) => available)
    .map(([timing]) => timing);
};

export const SeatCard = ({ seat, onAssign, onAssignShift, onMove, onVacate }: SeatCardProps) => {
  const availableFor = availabilityLabels(seat);
  const openTimings = availableTimings(seat);

  return (
    <Card className="h-full border-slate-200 bg-white/90 p-3">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-400">Seat</p>
          <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{seat.seatNumber}</p>
        </div>
        <Badge tone={toneBySeatStatus(seat.status)}>
          {seat.status === 'available' ? 'Available' : seat.status === 'partial' ? 'Partially Booked' : 'Fully Booked'}
        </Badge>
      </div>

      <div className="space-y-1.5">
        {seat.occupants.length > 0 ? (
          seat.occupants.map((occupant) => (
            <div key={occupant.id} className="rounded-xl border border-slate-100 bg-slate-50 p-2 dark:border-slate-800 dark:bg-slate-950/70">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{occupant.name}</p>
                  <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">{timingLabel[occupant.timing]}</p>
                </div>
                <Badge tone={toneByDueStatus(occupant.dueStatus)}>{occupant.daysLeft} days</Badge>
              </div>

              {onMove || onVacate ? (
                <div className="mt-2 flex gap-1.5">
                  {onMove ? (
                    <button
                      type="button"
                      onClick={() => onMove(seat, occupant)}
                      className="rounded-lg border border-brand-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-brand-700 dark:bg-slate-900"
                    >
                      Move
                    </button>
                  ) : null}
                  {onVacate ? (
                    <button
                      type="button"
                      onClick={() => onVacate(seat, occupant)}
                      className="rounded-lg border border-red-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-red-700 dark:bg-slate-900"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ))
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-2.5 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-400">
            No student assigned yet.
          </div>
        )}
      </div>

      <div className="mt-2 rounded-xl border border-brand-100 bg-brand-50/80 p-2 dark:border-brand-500/20 dark:bg-brand-500/10">
        <p className="text-[11px] uppercase tracking-[0.2em] text-brand-700 dark:text-brand-100">Open Shifts</p>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {availableFor.length > 0 ? (
            availableFor.map((label) => (
              <span
                key={label}
                className="rounded-full bg-white px-2 py-1 text-[11px] font-semibold text-brand-700 dark:bg-slate-900 dark:text-brand-100"
              >
                {label}
              </span>
            ))
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">No open shifts</span>
          )}
        </div>
      </div>

      {onAssignShift ? (
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {(['morning', 'noon', 'fulltime'] as Timing[]).map((timing) => (
            <button
              key={timing}
              type="button"
              onClick={() => onAssignShift(seat, timing)}
              disabled={!openTimings.includes(timing)}
              className="rounded-lg bg-brand-500 px-2 py-2 text-[11px] font-semibold text-white disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
            >
              {timingLabel[timing]}
            </button>
          ))}
        </div>
      ) : onAssign ? (
        <button
          onClick={() => onAssign(seat)}
          disabled={seat.status === 'full'}
          className="mt-2 w-full rounded-lg bg-brand-500 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
          type="button"
        >
          Book Seat
        </button>
      ) : null}
    </Card>
  );
};
