import { sequelize } from '../db/sequelize';
import { Payment } from '../models/Payment';
import { Student } from '../models/Student';
import { PaymentsRepository } from '../repositories/payments.repository';
import { StudentsRepository } from '../repositories/students.repository';
import { notFound } from '../utils/errors';
import { computeDueState } from '../utils/date';

export interface CreatePaymentInput {
  studentId: number;
  amount: number;
  paidAt: string;
}

export class PaymentsService {
  static async createPayment(input: CreatePaymentInput): Promise<Payment> {
    return sequelize.transaction(async (transaction) => {
      const student = await Student.findByPk(input.studentId, {
        transaction,
        lock: transaction.LOCK.UPDATE
      });

      if (!student) {
        throw notFound('Student not found');
      }

      const payment = await PaymentsRepository.createPayment(
        {
          studentId: input.studentId,
          amount: input.amount,
          paidAt: input.paidAt
        },
        transaction
      );

      const paidSum = await StudentsRepository.sumPayments(input.studentId, transaction);
      const remainingAmount = Math.max(Number(student.feesTotal) - paidSum, 0);
      const dueState = computeDueState(student.dueDate);

      await student.update(
        {
          remainingAmount,
          dueStatus: dueState.dueStatus,
          daysLeft: dueState.daysLeft
        },
        {
          transaction
        }
      );

      return payment;
    });
  }

  static async listStudentPayments(studentId: number): Promise<Payment[]> {
    const student = await StudentsRepository.findById(studentId);
    if (!student) {
      throw notFound('Student not found');
    }

    return PaymentsRepository.listByStudent(studentId);
  }
}
