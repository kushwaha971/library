import { Request, Response } from 'express';
import { sendSuccess } from '../utils/response';
import { StudentsService } from '../services/students.service';

export class StudentsController {
  static async list(req: Request, res: Response): Promise<void> {
    const filters = StudentsService.parseFilters(req.query as Record<string, unknown>);
    const result = await StudentsService.listStudents(filters);
    sendSuccess(res, result.items, 200, result.pagination);
  }

  static async create(req: Request, res: Response): Promise<void> {
    const created = await StudentsService.createStudent(req.body);
    const detail = await StudentsService.getStudentById(created.id);
    sendSuccess(res, detail, 201);
  }

  static async detail(req: Request, res: Response): Promise<void> {
    const studentId = Number(req.params.id);
    const detail = await StudentsService.getStudentById(studentId);
    sendSuccess(res, detail);
  }

  static async update(req: Request, res: Response): Promise<void> {
    const studentId = Number(req.params.id);
    await StudentsService.updateStudent(studentId, req.body);
    const detail = await StudentsService.getStudentById(studentId);
    sendSuccess(res, detail);
  }

  static async remove(req: Request, res: Response): Promise<void> {
    const studentId = Number(req.params.id);
    await StudentsService.deleteStudent(studentId);
    sendSuccess(res, { id: studentId, deleted: true });
  }
}
