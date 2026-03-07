import { FindOptions, Transaction } from 'sequelize';
import { Seat } from '../models/Seat';
import { Student } from '../models/Student';

const occupantsInclude = {
  model: Student,
  as: 'occupants',
  required: false
} as const;

export class SeatsRepository {
  static async listAll(): Promise<Seat[]> {
    return Seat.findAll({
      include: [occupantsInclude],
      order: [['seatNumber', 'ASC']]
    });
  }

  static async findById(id: number, transaction?: Transaction, lock = false): Promise<Seat | null> {
    return Seat.findByPk(id, {
      transaction,
      lock: lock ? transaction?.LOCK.UPDATE : undefined
    });
  }

  static async findByIdWithOccupants(id: number, transaction?: Transaction, lock = false): Promise<Seat | null> {
    if (lock && transaction) {
      const seat = await Seat.findByPk(id, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!seat) {
        return null;
      }

      const occupants = await Student.findAll({
        where: { seatId: id },
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      (seat as Seat & { occupants?: Student[] }).occupants = occupants;
      return seat;
    }

    const options: FindOptions = {
      include: [occupantsInclude],
      transaction
    };

    return Seat.findByPk(id, options);
  }

  static async findBySeatNumber(seatNumber: number, transaction?: Transaction): Promise<Seat | null> {
    return Seat.findOne({ where: { seatNumber }, transaction });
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
}
