import { sequelize } from '../db/sequelize';
import { Seat } from '../models/Seat';
import { Student } from '../models/Student';
import { SeatsRepository } from '../repositories/seats.repository';
import { StudentsRepository } from '../repositories/students.repository';
import { conflict, notFound } from '../utils/errors';

export class SeatsService {
  static async listSeats(): Promise<any[]> {
    const seats = await Seat.findAll({
      include: [
        {
          model: Student,
          as: 'currentStudent'
        }
      ],
      order: [['seatNumber', 'ASC']]
    });

    return seats.map((seat) => ({
      id: seat.id,
      seatNumber: seat.seatNumber,
      status: seat.status,
      currentStudent: seat.currentStudent
        ? {
            id: seat.currentStudent.id,
            name: seat.currentStudent.name,
            timing: seat.currentStudent.timing,
            dueStatus: seat.currentStudent.dueStatus,
            daysLeft: seat.currentStudent.daysLeft
          }
        : null
    }));
  }

  static async createSeat(seatNumber: number): Promise<Seat> {
    const existing = await SeatsRepository.findBySeatNumber(seatNumber);
    if (existing) {
      throw conflict('Seat number already exists');
    }

    return SeatsRepository.createSeat({
      seatNumber,
      status: 'available',
      currentStudentId: null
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
      const seat = await SeatsRepository.findById(seatId, transaction, true);
      if (!seat) {
        throw notFound('Seat not found');
      }

      if (seat.status === 'occupied') {
        throw conflict('Seat is already occupied');
      }

      const student = await StudentsRepository.findById(studentId, transaction);
      if (!student) {
        throw notFound('Student not found');
      }

      const studentSeat = await SeatsRepository.findByCurrentStudentId(studentId, transaction, true);
      if (studentSeat) {
        throw conflict('Student already has an active seat. Use move seat endpoint instead.');
      }

      await seat.update(
        {
          status: 'occupied',
          currentStudentId: studentId
        },
        { transaction }
      );
    });
  }

  static async moveSeat(sourceSeatId: number, targetSeatId: number): Promise<void> {
    if (sourceSeatId === targetSeatId) {
      throw conflict('Source and target seats cannot be the same');
    }

    await sequelize.transaction(async (transaction) => {
      const sourceSeat = await SeatsRepository.findById(sourceSeatId, transaction, true);
      if (!sourceSeat) {
        throw notFound('Source seat not found');
      }

      if (!sourceSeat.currentStudentId || sourceSeat.status !== 'occupied') {
        throw conflict('Source seat is not occupied');
      }

      const targetSeat = await SeatsRepository.findById(targetSeatId, transaction, true);
      if (!targetSeat) {
        throw notFound('Target seat not found');
      }

      if (targetSeat.status === 'occupied') {
        throw conflict('Target seat is already occupied');
      }

      const studentId = sourceSeat.currentStudentId;

      await sourceSeat.update(
        {
          status: 'available',
          currentStudentId: null
        },
        { transaction }
      );

      await targetSeat.update(
        {
          status: 'occupied',
          currentStudentId: studentId
        },
        { transaction }
      );
    });
  }

  static async vacateSeat(seatId: number): Promise<void> {
    await sequelize.transaction(async (transaction) => {
      const seat = await SeatsRepository.findById(seatId, transaction, true);
      if (!seat) {
        throw notFound('Seat not found');
      }

      if (seat.status === 'available') {
        return;
      }

      await seat.update(
        {
          status: 'available',
          currentStudentId: null
        },
        { transaction }
      );
    });
  }
}
