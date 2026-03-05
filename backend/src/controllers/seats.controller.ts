import { Request, Response } from 'express';
import { SeatsService } from '../services/seats.service';
import { sendSuccess } from '../utils/response';

export class SeatsController {
  static async list(_req: Request, res: Response): Promise<void> {
    const seats = await SeatsService.listSeats();
    sendSuccess(res, seats);
  }

  static async create(req: Request, res: Response): Promise<void> {
    const seat = await SeatsService.createSeat(req.body.seatNumber);
    sendSuccess(
      res,
      {
        id: seat.id,
        seatNumber: seat.seatNumber,
        status: seat.status
      },
      201
    );
  }

  static async update(req: Request, res: Response): Promise<void> {
    const seatId = Number(req.params.id);
    const seat = await SeatsService.updateSeat(seatId, req.body.seatNumber);
    sendSuccess(res, {
      id: seat.id,
      seatNumber: seat.seatNumber,
      status: seat.status
    });
  }

  static async assign(req: Request, res: Response): Promise<void> {
    const seatId = Number(req.params.id);
    await SeatsService.assignSeat(seatId, req.body.studentId);
    sendSuccess(res, { seatId, assigned: true });
  }

  static async move(req: Request, res: Response): Promise<void> {
    const seatId = Number(req.params.id);
    await SeatsService.moveSeat(seatId, req.body.targetSeatId);
    sendSuccess(res, { sourceSeatId: seatId, targetSeatId: req.body.targetSeatId, moved: true });
  }

  static async vacate(req: Request, res: Response): Promise<void> {
    const seatId = Number(req.params.id);
    await SeatsService.vacateSeat(seatId);
    sendSuccess(res, { seatId, vacated: true });
  }
}
