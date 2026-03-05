import { Router } from 'express';
import { CronController } from '../controllers/cron.controller';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.get('/due-status', asyncHandler(CronController.runDueStatus));

export default router;
