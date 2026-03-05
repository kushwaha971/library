import { PaymentsRepository } from '../repositories/payments.repository';
import { SeatsRepository } from '../repositories/seats.repository';
import { StudentsRepository } from '../repositories/students.repository';

export class ReportsService {
  static async summary(): Promise<any> {
    const [
      totalStudents,
      totalSeats,
      occupiedSeats,
      availableSeats,
      totalCollected,
      totalPending,
      timingBreakdown,
      dueStatusBreakdown
    ] = await Promise.all([
      StudentsRepository.findAllFiltered({ page: 1, limit: 1 }).then((x) => x.count),
      SeatsRepository.countAll(),
      SeatsRepository.countByStatus('occupied'),
      SeatsRepository.countByStatus('available'),
      PaymentsRepository.sumAll(),
      StudentsRepository.sumRemaining(),
      StudentsRepository.countByTiming(),
      StudentsRepository.countByDueStatus()
    ]);

    return {
      totals: {
        totalStudents,
        totalSeats,
        occupiedSeats,
        availableSeats,
        totalCollected,
        totalPending
      },
      breakdown: {
        timing: timingBreakdown,
        dueStatus: dueStatusBreakdown
      }
    };
  }
}
