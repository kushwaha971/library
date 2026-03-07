import { Request, Response } from 'express';
import { DueCheckService } from '../services/dueCheck.service';
import { sendSuccess } from '../utils/response';

export class DueCheckController {
  static async runNow(_req: Request, res: Response): Promise<void> {
    const snapshot = await DueCheckService.run();
    sendSuccess(res, snapshot);
  }
}
