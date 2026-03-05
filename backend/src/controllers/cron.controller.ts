import { Request, Response } from 'express';
import { runDueStatusCron } from '../cron/dueStatusCron';
import { sendSuccess } from '../utils/response';

export class CronController {
  static async runDueStatus(_req: Request, res: Response): Promise<void> {
    await runDueStatusCron();
    sendSuccess(res, { status: 'ok', ranAt: new Date().toISOString() });
  }
}
