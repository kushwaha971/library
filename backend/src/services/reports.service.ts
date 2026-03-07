import { PaymentsRepository } from '../repositories/payments.repository';
import { SeatsRepository } from '../repositories/seats.repository';
import { StudentsRepository } from '../repositories/students.repository';
import { getSeatAvailability } from '../utils/seatAllocation';

export class ReportsService {
  static async summary(): Promise<any> {
    const [totalStudents, seats, totalCollected, totalPending, timingBreakdown, dueStatusBreakdown] = await Promise.all([
      StudentsRepository.findAllFiltered({ page: 1, limit: 1 }).then((result) => result.count),
      SeatsRepository.listAll(),
      PaymentsRepository.sumAll(),
      StudentsRepository.sumRemaining(),
      StudentsRepository.countByTiming(),
      StudentsRepository.countByDueStatus()
    ]);

    const seatCounts = seats.reduce(
      (accumulator, seat) => {
        const { status } = getSeatAvailability(seat.occupants ?? []);
        accumulator[status] += 1;
        return accumulator;
      },
      {
        available: 0,
        partial: 0,
        full: 0
      }
    );

    return {
      totals: {
        totalStudents,
        totalSeats: seats.length,
        occupiedSeats: seatCounts.partial + seatCounts.full,
        availableSeats: seatCounts.available,
        partialSeats: seatCounts.partial,
        fullSeats: seatCounts.full,
        totalCollected,
        totalPending
      },
      breakdown: {
        timing: timingBreakdown,
        dueStatus: dueStatusBreakdown,
        seatStatus: [
          { status: 'available', count: seatCounts.available },
          { status: 'partial', count: seatCounts.partial },
          { status: 'full', count: seatCounts.full }
        ]
      }
    };
  }
}
