import { Router } from 'express';
import { SeatsController } from '../controllers/seats.controller';
import { validate } from '../middlewares/validate';
import { asyncHandler } from '../utils/asyncHandler';
import {
  availabilityQuerySchema,
  assignSeatSchema,
  createSeatSchema,
  moveSeatSchema,
  seatIdParamSchema,
  updateSeatSchema,
  vacateSeatSchema
} from '../validators/seats.validator';

const router = Router();

router.get('/', asyncHandler(SeatsController.list));
router.get('/availability', validate(availabilityQuerySchema, 'query'), asyncHandler(SeatsController.availability));
router.post('/', validate(createSeatSchema), asyncHandler(SeatsController.create));
router.put('/:id', validate(seatIdParamSchema, 'params'), validate(updateSeatSchema), asyncHandler(SeatsController.update));
router.post(
  '/:id/assign',
  validate(seatIdParamSchema, 'params'),
  validate(assignSeatSchema),
  asyncHandler(SeatsController.assign)
);
router.post('/:id/move', validate(seatIdParamSchema, 'params'), validate(moveSeatSchema), asyncHandler(SeatsController.move));
router.post('/:id/vacate', validate(seatIdParamSchema, 'params'), validate(vacateSeatSchema), asyncHandler(SeatsController.vacate));

export default router;
