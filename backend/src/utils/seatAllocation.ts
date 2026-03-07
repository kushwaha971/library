import { DueStatus, Timing } from '../constants/enums';

export type SeatStatus = 'available' | 'partial' | 'full';

export interface SeatAvailability {
  fulltime: boolean;
  morning: boolean;
  noon: boolean;
}

export interface SeatOccupantSnapshot {
  id: number;
  name: string;
  timing: Timing;
  dueStatus: DueStatus;
  daysLeft: number;
}

const TIMING_ORDER: Record<Timing, number> = {
  fulltime: 0,
  morning: 1,
  noon: 2
};

export const sortSeatOccupants = <T extends Pick<SeatOccupantSnapshot, 'timing' | 'name'>>(occupants: T[]): T[] => {
  return [...occupants].sort((left, right) => {
    const timingDiff = TIMING_ORDER[left.timing] - TIMING_ORDER[right.timing];
    if (timingDiff !== 0) {
      return timingDiff;
    }

    return left.name.localeCompare(right.name);
  });
};

export const getSeatAvailability = (
  occupants: Array<Pick<SeatOccupantSnapshot, 'timing'>>
): { status: SeatStatus; availability: SeatAvailability } => {
  const hasFulltime = occupants.some((occupant) => occupant.timing === 'fulltime');
  const hasMorning = occupants.some((occupant) => occupant.timing === 'morning');
  const hasNoon = occupants.some((occupant) => occupant.timing === 'noon');

  const availability: SeatAvailability = {
    fulltime: !hasFulltime && !hasMorning && !hasNoon,
    morning: !hasFulltime && !hasMorning,
    noon: !hasFulltime && !hasNoon
  };

  let status: SeatStatus = 'available';
  if (hasFulltime || (hasMorning && hasNoon)) {
    status = 'full';
  } else if (hasMorning || hasNoon) {
    status = 'partial';
  }

  return { status, availability };
};

export const getSeatConflictReason = (
  occupants: Array<Pick<SeatOccupantSnapshot, 'id' | 'timing'>>,
  requestedTiming: Timing,
  excludeStudentId?: number
): string | null => {
  const activeOccupants = occupants.filter((occupant) => occupant.id !== excludeStudentId);
  const { availability } = getSeatAvailability(activeOccupants);

  if (requestedTiming === 'fulltime' && !availability.fulltime) {
    return 'Full Time requires a fully empty seat because it blocks both Morning and Noon.';
  }

  if (requestedTiming === 'morning' && !availability.morning) {
    return 'Morning is already booked on this seat or blocked by a Full Time allocation.';
  }

  if (requestedTiming === 'noon' && !availability.noon) {
    return 'Noon is already booked on this seat or blocked by a Full Time allocation.';
  }

  return null;
};
