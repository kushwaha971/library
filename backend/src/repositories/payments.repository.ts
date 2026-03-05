import { Transaction } from 'sequelize';
import { Payment } from '../models/Payment';

export class PaymentsRepository {
  static async createPayment(payload: Partial<Payment>, transaction?: Transaction): Promise<Payment> {
    return Payment.create(payload as any, { transaction });
  }

  static async listByStudent(studentId: number): Promise<Payment[]> {
    return Payment.findAll({
      where: { studentId },
      order: [['paidAt', 'DESC']]
    });
  }

  static async sumAll(): Promise<number> {
    const value = await Payment.sum('amount');
    return Number(value ?? 0);
  }
}
