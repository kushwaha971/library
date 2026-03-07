import { Request, Response } from 'express';
import { SeatsService } from '../services/seats.service';
import { sendSuccess } from '../utils/response';

export class SeatsController {
  static async list(_req: Request, res: Response): Promise<void> {
    const seats = await SeatsService.listSeats();
    sendSuccess(res, seats);
  }

  static async availability(req: Request, res: Response): Promise<void> {
    const seats = await SeatsService.getSeatAvailability(req.query as { shift?: 'fulltime' | 'morning' | 'noon'; search?: string });
    sendSuccess(res, seats);
  }

  static async create(req: Request, res: Response): Promise<void> {
    const seat = await SeatsService.createSeat(req.body.seatNumber);
    sendSuccess(
      res,
      {
        id: seat.id,
        seatNumber: seat.seatNumber
      },
      201
    );
  }

  static async update(req: Request, res: Response): Promise<void> {
    const seatId = Number(req.params.id);
    const seat = await SeatsService.updateSeat(seatId, req.body.seatNumber);
    sendSuccess(res, {
      id: seat.id,
      seatNumber: seat.seatNumber
    });
  }

  static async assign(req: Request, res: Response): Promise<void> {
    const seatId = Number(req.params.id);
    await SeatsService.assignSeat(seatId, req.body.studentId);
    sendSuccess(res, { seatId, assigned: true });
  }

  static async book(req: Request, res: Response): Promise<void> {
    await SeatsService.assignSeat(req.body.seatId, req.body.studentId);
    sendSuccess(res, { seatId: req.body.seatId, studentId: req.body.studentId, booked: true }, 201);
  }

  static async move(req: Request, res: Response): Promise<void> {
    const seatId = Number(req.params.id);
    await SeatsService.moveSeat(seatId, req.body.targetSeatId, req.body.studentId);
    sendSuccess(res, { sourceSeatId: seatId, targetSeatId: req.body.targetSeatId, moved: true });
  }

  static async vacate(req: Request, res: Response): Promise<void> {
    const seatId = Number(req.params.id);
    await SeatsService.vacateSeat(seatId, req.body.studentId);
    sendSuccess(res, { seatId, studentId: req.body.studentId ?? null, vacated: true });
  }

  static async cancelBooking(req: Request, res: Response): Promise<void> {
    const studentId = Number(req.params.id);
    await SeatsService.cancelBooking(studentId);
    sendSuccess(res, { studentId, cancelled: true });
  }
}
