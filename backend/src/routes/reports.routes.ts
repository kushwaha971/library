import { Router } from 'express';
import { ReportsController } from '../controllers/reports.controller';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/summary', asyncHandler(ReportsController.summary));

export default router;
