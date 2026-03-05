import { Router } from 'express';
import { StudentsController } from '../controllers/students.controller';
import { asyncHandler } from '../utils/asyncHandler';
import { validate } from '../middlewares/validate';
import {
  createStudentSchema,
  listStudentsQuerySchema,
  studentIdParamSchema,
  updateStudentSchema
} from '../validators/students.validator';

const router = Router();

router.get('/', validate(listStudentsQuerySchema, 'query'), asyncHandler(StudentsController.list));
router.post('/', validate(createStudentSchema), asyncHandler(StudentsController.create));
router.get('/:id', validate(studentIdParamSchema, 'params'), asyncHandler(StudentsController.detail));
router.put(
  '/:id',
  validate(studentIdParamSchema, 'params'),
  validate(updateStudentSchema),
  asyncHandler(StudentsController.update)
);
router.delete('/:id', validate(studentIdParamSchema, 'params'), asyncHandler(StudentsController.remove));

export default router;
