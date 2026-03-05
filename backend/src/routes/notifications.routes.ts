import { Router } from 'express';
import { NotificationsController } from '../controllers/notifications.controller';
import { validate } from '../middlewares/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { listNotificationsQuerySchema, notificationIdParamSchema } from '../validators/notifications.validator';

const router = Router();

router.get('/', validate(listNotificationsQuerySchema, 'query'), asyncHandler(NotificationsController.list));
router.get('/latest', asyncHandler(NotificationsController.latest));
router.post('/run-now', asyncHandler(NotificationsController.runNow));
router.post('/:id/read', validate(notificationIdParamSchema, 'params'), asyncHandler(NotificationsController.markRead));

export default router;
