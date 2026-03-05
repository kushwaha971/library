import { Router } from 'express';
import cronRoutes from './cron.routes';
import notificationsRoutes from './notifications.routes';
import paymentsRoutes from './payments.routes';
import reportsRoutes from './reports.routes';
import seatsRoutes from './seats.routes';
import studentsRoutes from './students.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

router.use('/students', studentsRoutes);
router.use('/seats', seatsRoutes);
router.use('/payments', paymentsRoutes);
router.use('/reports', reportsRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/cron', cronRoutes);

export default router;
