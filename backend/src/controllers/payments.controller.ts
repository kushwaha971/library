import { Request, Response } from 'express';
import { PaymentsService } from '../services/payments.service';
import { sendSuccess } from '../utils/response';

export class PaymentsController {
  static async create(req: Request, res: Response): Promise<void> {
    const payment = await PaymentsService.createPayment(req.body);
    sendSuccess(
      res,
      {
        id: payment.id,
        studentId: payment.studentId,
        amount: Number(payment.amount),
        paidAt: payment.paidAt,
        createdAt: payment.createdAt
      },
      201
    );
  }

  static async listByStudent(req: Request, res: Response): Promise<void> {
    const studentId = Number(req.params.id);
    const payments = await PaymentsService.listStudentPayments(studentId);
    sendSuccess(
      res,
      payments.map((payment) => ({
        id: payment.id,
        studentId: payment.studentId,
        amount: Number(payment.amount),
        paidAt: payment.paidAt,
        createdAt: payment.createdAt
      }))
    );
  }
}
