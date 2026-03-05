import { Transaction } from 'sequelize';
import { Seat } from '../models/Seat';
import { Student } from '../models/Student';

export class SeatsRepository {
  static async listAll(): Promise<Seat[]> {
    return Seat.findAll({
      include: [
        {
          model: Student,
          as: 'currentStudent'
        }
      ],
      order: [['seatNumber', 'ASC']]
    });
  }

  static async findById(id: number, transaction?: Transaction, lock = false): Promise<Seat | null> {
    return Seat.findByPk(id, {
      transaction,
      lock: lock ? transaction?.LOCK.UPDATE : undefined
    });
  }

  static async findBySeatNumber(seatNumber: number, transaction?: Transaction): Promise<Seat | null> {
    return Seat.findOne({ where: { seatNumber }, transaction });
  }

  static async findByCurrentStudentId(studentId: number, transaction?: Transaction, lock = false): Promise<Seat | null> {
    return Seat.findOne({
      where: { currentStudentId: studentId },
      transaction,
      lock: lock ? transaction?.LOCK.UPDATE : undefined
    });
  }

  static async createSeat(payload: Partial<Seat>, transaction?: Transaction): Promise<Seat> {
    return Seat.create(payload as any, { transaction });
  }

  static async updateSeat(id: number, payload: Partial<Seat>, transaction?: Transaction): Promise<void> {
    await Seat.update(payload as any, { where: { id }, transaction });
  }

  static async countAll(): Promise<number> {
    return Seat.count();
  }

  static async countByStatus(status: 'available' | 'occupied'): Promise<number> {
    return Seat.count({ where: { status } });
  }
}
