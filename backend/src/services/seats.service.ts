import { sequelize } from '../db/sequelize';
import { Seat } from '../models/Seat';
import { Student } from '../models/Student';
import { SeatsRepository } from '../repositories/seats.repository';
import { StudentsRepository } from '../repositories/students.repository';
import { conflict, notFound } from '../utils/errors';
import { getSeatAvailability, getSeatConflictReason, sortSeatOccupants } from '../utils/seatAllocation';

type SeatFilters = {
  shift?: 'fulltime' | 'morning' | 'noon';
  search?: string;
};

const mapSeat = (seat: Seat) => {
  const occupants = sortSeatOccupants(
    (seat.occupants ?? []).map((occupant) => ({
      id: occupant.id,
      name: occupant.name,
      timing: occupant.timing,
      dueStatus: occupant.dueStatus,
      daysLeft: occupant.daysLeft
    }))
  );

  const { status, availability } = getSeatAvailability(occupants);

  return {
    id: seat.id,
    seatNumber: seat.seatNumber,
    status,
    availability,
    occupants
  };
};

const matchesSeatFilters = (
  seat: ReturnType<typeof mapSeat>,
  filters?: SeatFilters
): boolean => {
  if (filters?.shift && !seat.availability[filters.shift]) {
    return false;
  }

  if (!filters?.search) {
    return true;
  }

  const search = filters.search.toLowerCase();
  return (
    String(seat.seatNumber).includes(search) ||
    seat.occupants.some((occupant) => occupant.name.toLowerCase().includes(search))
  );
};

export class SeatsService {
  static async listSeats(filters?: SeatFilters): Promise<any[]> {
    const seats = await SeatsRepository.listAll();
    return seats.map(mapSeat).filter((seat) => matchesSeatFilters(seat, filters));
  }

  static async getSeatAvailability(filters: SeatFilters): Promise<any[]> {
    return this.listSeats(filters);
  }

  static async createSeat(seatNumber: number): Promise<Seat> {
    const existing = await SeatsRepository.findBySeatNumber(seatNumber);
    if (existing) {
      throw conflict('Seat number already exists');
    }

    return SeatsRepository.createSeat({
      seatNumber
    });
  }

  static async updateSeat(id: number, seatNumber: number): Promise<Seat> {
    const seat = await SeatsRepository.findById(id);
    if (!seat) {
      throw notFound('Seat not found');
    }

    const duplicate = await SeatsRepository.findBySeatNumber(seatNumber);
    if (duplicate && duplicate.id !== id) {
      throw conflict('Seat number already exists');
    }

    await seat.update({ seatNumber });
    return seat;
  }

  static async assignSeat(seatId: number, studentId: number): Promise<void> {
    await sequelize.transaction(async (transaction) => {
      const seat = await SeatsRepository.findByIdWithOccupants(seatId, transaction, true);
      if (!seat) {
        throw notFound('Seat not found');
      }

      const student = await StudentsRepository.findById(studentId, transaction);
      if (!student) {
        throw notFound('Student not found');
      }

      if (student.seatId) {
        throw conflict('Student already has an active seat. Use move seat endpoint instead.');
      }

      const reason = getSeatConflictReason(seat.occupants ?? [], student.timing);
      if (reason) {
        throw conflict(reason);
      }

      await student.update({ seatId: seatId }, { transaction });
    });
  }

  static async moveSeat(sourceSeatId: number, targetSeatId: number, studentId?: number): Promise<void> {
    if (sourceSeatId === targetSeatId) {
      throw conflict('Source and target seats cannot be the same');
    }

    await sequelize.transaction(async (transaction) => {
      const sortedSeatIds = [sourceSeatId, targetSeatId].sort((left, right) => left - right);
      const firstId = sortedSeatIds[0]!;
      const secondId = sortedSeatIds[1]!;
      const firstSeat = await SeatsRepository.findByIdWithOccupants(firstId, transaction, true);
      const secondSeat = await SeatsRepository.findByIdWithOccupants(secondId, transaction, true);

      const sourceSeat = sourceSeatId === firstId ? firstSeat : secondSeat;
      const targetSeat = targetSeatId === firstId ? firstSeat : secondSeat;

      if (!sourceSeat) {
        throw notFound('Source seat not found');
      }

      if (!targetSeat) {
        throw notFound('Target seat not found');
      }

      const sourceOccupants = sourceSeat.occupants ?? [];
      if (sourceOccupants.length === 0) {
        throw conflict('Source seat has no active bookings');
      }

      const movingStudent =
        typeof studentId === 'number'
          ? sourceOccupants.find((occupant) => occupant.id === studentId)
          : sourceOccupants.length === 1
            ? sourceOccupants[0]
            : null;

      if (!movingStudent) {
        throw conflict('Seat has multiple allocations. Specify which student should be moved.');
      }

      const reason = getSeatConflictReason(targetSeat.occupants ?? [], movingStudent.timing);
      if (reason) {
        throw conflict(reason);
      }

      await movingStudent.update({ seatId: targetSeat.id }, { transaction });
    });
  }

  static async vacateSeat(seatId: number, studentId?: number): Promise<void> {
    await sequelize.transaction(async (transaction) => {
      const seat = await SeatsRepository.findByIdWithOccupants(seatId, transaction, true);
      if (!seat) {
        throw notFound('Seat not found');
      }

      const occupants = seat.occupants ?? [];
      if (occupants.length === 0) {
        return;
      }

      const studentToVacate =
        typeof studentId === 'number'
          ? occupants.find((occupant) => occupant.id === studentId)
          : occupants.length === 1
            ? occupants[0]
            : null;

      if (!studentToVacate) {
        throw conflict('Seat has multiple allocations. Specify which student should be vacated.');
      }

      await studentToVacate.update({ seatId: null }, { transaction });
    });
  }

  static async cancelBooking(studentId: number): Promise<void> {
    await sequelize.transaction(async (transaction) => {
      const student = await StudentsRepository.findById(studentId, transaction);
      if (!student) {
        throw notFound('Booking not found');
      }

      if (!student.seatId) {
        return;
      }

      const seat = await SeatsRepository.findById(student.seatId, transaction, true);
      if (!seat) {
        throw notFound('Seat not found');
      }

      await student.update({ seatId: null }, { transaction });
    });
  }
}
