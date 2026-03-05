import { Request, Response } from 'express';
import { NotificationsService } from '../services/notifications.service';
import { sendSuccess } from '../utils/response';

export class NotificationsController {
  static async list(req: Request, res: Response): Promise<void> {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 20);
    const result = await NotificationsService.list(page, limit);
    sendSuccess(res, result.items, 200, result.pagination);
  }

  static async latest(_req: Request, res: Response): Promise<void> {
    const latest = await NotificationsService.latest();
    sendSuccess(res, latest);
  }

  static async markRead(req: Request, res: Response): Promise<void> {
    const id = Number(req.params.id);
    await NotificationsService.markAsRead(id);
    sendSuccess(res, { id, isRead: true });
  }

  static async runNow(_req: Request, res: Response): Promise<void> {
    const latest = await NotificationsService.runNow();
    sendSuccess(res, latest);
  }
}
