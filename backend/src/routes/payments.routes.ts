import { Router } from 'express';
import { PaymentsController } from '../controllers/payments.controller';
import { validate } from '../middlewares/validate';
import { asyncHandler } from '../utils/asyncHandler';
import { createPaymentSchema, paymentStudentParamSchema } from '../validators/payments.validator';

const router = Router();

router.post('/', validate(createPaymentSchema), asyncHandler(PaymentsController.create));
router.get('/student/:id', validate(paymentStudentParamSchema, 'params'), asyncHandler(PaymentsController.listByStudent));

export default router;
