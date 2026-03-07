import { StudentsService } from './students.service';

export class DueCheckService {
  static async run(): Promise<{
    generatedAt: string;
    counts: { green: number; warn: number; red: number };
    changedStudents: Array<{
      studentId: number;
      name: string;
      seatNumber: number | null;
      dueDate: string;
      oldStatus: string;
      newStatus: string;
      daysLeft: number;
    }>;
    dueStudents: Array<{
      studentId: number;
      name: string;
      seatNumber: number | null;
      dueDate: string;
      dueStatus: string;
      daysLeft: number;
    }>;
  }> {
    const snapshot = await StudentsService.recomputeDueStates();

    return {
      generatedAt: new Date().toISOString(),
      counts: snapshot.counts,
      changedStudents: snapshot.changedStudents,
      dueStudents: snapshot.dueStudents
    };
  }
}
