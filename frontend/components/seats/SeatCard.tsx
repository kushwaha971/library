import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { Seat } from '@/types/domain';

interface SeatCardProps {
  seat: Seat;
  onAssign: (seat: Seat) => void;
  onMove: (seat: Seat) => void;
  onVacate: (seat: Seat) => void;
}

const toneByStatus = (status: string): 'green' | 'warn' | 'red' => {
  if (status === 'green') {
    return 'green';
  }
  if (status === 'warn') {
    return 'warn';
  }
  return 'red';
};

export const SeatCard = ({ seat, onAssign, onMove, onVacate }: SeatCardProps) => {
  const occupied = seat.status === 'occupied';

  return (
    <Card className={`h-full ${occupied ? 'border-brand-100' : 'border-slate-100'}`}>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">Seat #{seat.seatNumber}</p>
        <Badge tone={occupied ? 'warn' : 'green'}>{occupied ? 'Occupied' : 'Available'}</Badge>
      </div>

      {occupied && seat.currentStudent ? (
        <div className="min-w-0 space-y-2">
          <p className="truncate text-sm font-semibold">{seat.currentStudent.name}</p>
          <p className="text-xs uppercase tracking-wide text-slate-500">{seat.currentStudent.timing}</p>
          <Badge tone={toneByStatus(seat.currentStudent.dueStatus)}>
            {seat.currentStudent.daysLeft} days left
          </Badge>
        </div>
      ) : (
        <p className="text-sm text-slate-500">No student assigned</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        {!occupied ? (
          <button
            onClick={() => onAssign(seat)}
            className="col-span-2 min-h-[44px] rounded-xl bg-brand-500 text-sm font-semibold text-white"
            type="button"
          >
            Assign Seat
          </button>
        ) : (
          <>
            <button
              onClick={() => onMove(seat)}
              className="min-h-[44px] rounded-xl border border-brand-200 bg-brand-50 text-sm font-semibold text-brand-700"
              type="button"
            >
              Move
            </button>
            <button
              onClick={() => onVacate(seat)}
              className="min-h-[44px] rounded-xl border border-red-200 bg-red-50 text-sm font-semibold text-red-700"
              type="button"
            >
              Vacate
            </button>
          </>
        )}
      </div>
    </Card>
  );
};
