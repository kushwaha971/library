import { Router } from 'express';
import { DueCheckController } from '../controllers/dueCheck.controller';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/run-now', asyncHandler(DueCheckController.runNow));

export default router;
