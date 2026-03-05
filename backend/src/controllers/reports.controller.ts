import { Request, Response } from 'express';
import { ReportsService } from '../services/reports.service';
import { sendSuccess } from '../utils/response';

export class ReportsController {
  static async summary(_req: Request, res: Response): Promise<void> {
    const summary = await ReportsService.summary();
    sendSuccess(res, summary);
  }
}
