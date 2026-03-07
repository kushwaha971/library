import { Router } from 'express';
import dueCheckRoutes from './due-check.routes';
import paymentsRoutes from './payments.routes';
import reportsRoutes from './reports.routes';
import seatsRoutes from './seats.routes';
import studentsRoutes from './students.routes';
import { SeatsController } from '../controllers/seats.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../middlewares/validate';
import { bookSeatSchema } from '../validators/seats.validator';
import { studentIdParamSchema } from '../validators/students.validator';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

router.use('/students', studentsRoutes);
router.use('/seats', seatsRoutes);
router.post('/book-seat', validate(bookSeatSchema), asyncHandler(SeatsController.book));
router.delete('/booking/:id', validate(studentIdParamSchema, 'params'), asyncHandler(SeatsController.cancelBooking));
router.use('/payments', paymentsRoutes);
router.use('/reports', reportsRoutes);
router.use('/due-check', dueCheckRoutes);

export default router;
