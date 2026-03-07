import { memo } from 'react';
import { Seat, SeatOccupant, Timing } from '@/types/domain';
import { SeatCard } from './SeatCard';

interface SeatGridProps {
  seats: Seat[];
  onAssign?: (seat: Seat) => void;
  onAssignShift?: (seat: Seat, shift: Timing) => void;
  onMove?: (seat: Seat, occupant: SeatOccupant) => void;
  onVacate?: (seat: Seat, occupant: SeatOccupant) => void;
}

export const SeatGrid = memo(({ seats, onAssign, onAssignShift, onMove, onVacate }: SeatGridProps) => {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {seats.map((seat) => (
        <SeatCard
          key={seat.id}
          seat={seat}
          onAssign={onAssign}
          onAssignShift={onAssignShift}
          onMove={onMove}
          onVacate={onVacate}
        />
      ))}
    </div>
  );
});

SeatGrid.displayName = 'SeatGrid';
