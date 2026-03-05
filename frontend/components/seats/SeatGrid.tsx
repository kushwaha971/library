import { memo } from 'react';
import { Seat } from '@/types/domain';
import { SeatCard } from './SeatCard';

interface SeatGridProps {
  seats: Seat[];
  onAssign: (seat: Seat) => void;
  onMove: (seat: Seat) => void;
  onVacate: (seat: Seat) => void;
}

export const SeatGrid = memo(({ seats, onAssign, onMove, onVacate }: SeatGridProps) => {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {seats.map((seat) => (
        <SeatCard key={seat.id} seat={seat} onAssign={onAssign} onMove={onMove} onVacate={onVacate} />
      ))}
    </div>
  );
});

SeatGrid.displayName = 'SeatGrid';
