import { Op } from 'sequelize';
import { DUE_STATUSES, TIMINGS } from '../constants/enums';
import { sequelize } from '../db/sequelize';
import { Payment } from '../models/Payment';
import { Seat } from '../models/Seat';
import { Student } from '../models/Student';
import { PaymentsRepository } from '../repositories/payments.repository';
import { SeatsRepository } from '../repositories/seats.repository';
import { StudentFilters, StudentsRepository } from '../repositories/students.repository';
import { badRequest, conflict, notFound } from '../utils/errors';
import { computeDueState, toIsoDate } from '../utils/date';

export interface CreateStudentInput {
  name: string;
  phone?: string | null;
  timing: 'fulltime' | 'morning' | 'noon' | 'night';
  seatId?: number;
  feesTotal: number;
  paidAmount: number;
  feesFromDate: string;
  feesToDate: string;
  dueDate?: string;
}

export interface UpdateStudentInput {
  name?: string;
  phone?: string | null;
  timing?: 'fulltime' | 'morning' | 'noon' | 'night';
  feesTotal?: number;
  feesFromDate?: string;
  feesToDate?: string;
  dueDate?: string;
}

export class StudentsService {
  static async createStudent(input: CreateStudentInput): Promise<Student> {
    return sequelize.transaction(async (transaction) => {
      const dueDate = input.dueDate ?? input.feesToDate;
      const dueState = computeDueState(dueDate);
      const remainingAmount = Math.max(input.feesTotal - input.paidAmount, 0);

      const student = await StudentsRepository.createStudent(
        {
          name: input.name,
          phone: input.phone ?? null,
          timing: input.timing,
          feesTotal: input.feesTotal,
          feesFromDate: input.feesFromDate,
          feesToDate: input.feesToDate,
          dueDate,
          remainingAmount,
          dueStatus: dueState.dueStatus,
          daysLeft: dueState.daysLeft
        },
        transaction
      );

      if (input.seatId) {
        const seat = await SeatsRepository.findById(input.seatId, transaction, true);
        if (!seat) {
          throw notFound('Seat not found');
        }

        if (seat.status === 'occupied') {
          throw conflict('Seat is already occupied');
        }

        await seat.update(
          {
            status: 'occupied',
            currentStudentId: student.id
          },
          { transaction }
        );
      }

      if (input.paidAmount > 0) {
        await PaymentsRepository.createPayment(
          {
            studentId: student.id,
            amount: input.paidAmount,
            paidAt: toIsoDate(new Date())
          },
          transaction
        );
      }

      return student;
    });
  }

  static async updateStudent(id: number, input: UpdateStudentInput): Promise<Student> {
    return sequelize.transaction(async (transaction) => {
      const student = await StudentsRepository.findById(id, transaction);
      if (!student) {
        throw notFound('Student not found');
      }

      const nextDueDate = input.dueDate ?? input.feesToDate ?? student.dueDate;
      const dueState = computeDueState(nextDueDate);

      const paymentSum = await StudentsRepository.sumPayments(student.id, transaction);
      const nextFeesTotal = input.feesTotal ?? student.feesTotal;
      const remainingAmount = Math.max(nextFeesTotal - paymentSum, 0);

      await StudentsRepository.updateStudent(
        id,
        {
          ...input,
          dueDate: nextDueDate,
          dueStatus: dueState.dueStatus,
          daysLeft: dueState.daysLeft,
          remainingAmount,
          feesTotal: nextFeesTotal
        },
        transaction
      );

      const updated = await StudentsRepository.findById(id, transaction);
      if (!updated) {
        throw notFound('Student not found after update');
      }

      return updated;
    });
  }

  static async deleteStudent(id: number): Promise<void> {
    await sequelize.transaction(async (transaction) => {
      const student = await StudentsRepository.findById(id, transaction);
      if (!student) {
        throw notFound('Student not found');
      }

      const occupiedSeat = await SeatsRepository.findByCurrentStudentId(id, transaction, true);
      if (occupiedSeat) {
        await occupiedSeat.update(
          {
            status: 'available',
            currentStudentId: null
          },
          { transaction }
        );
      }

      await StudentsRepository.deleteStudent(id, transaction);
    });
  }

  static async getStudentById(id: number): Promise<any> {
    const student = await Student.findByPk(id, {
      include: [
        {
          model: Seat,
          as: 'seat'
        },
        {
          model: Payment,
          as: 'payments'
        }
      ]
    });

    if (!student) {
      throw notFound('Student not found');
    }

    const payments = [...(student.payments ?? [])].sort((a, b) => (a.paidAt < b.paidAt ? 1 : -1));

    return {
      id: student.id,
      name: student.name,
      phone: student.phone,
      timing: student.timing,
      feesTotal: Number(student.feesTotal),
      feesFromDate: student.feesFromDate,
      feesToDate: student.feesToDate,
      dueDate: student.dueDate,
      remainingAmount: Number(student.remainingAmount),
      dueStatus: student.dueStatus,
      daysLeft: student.daysLeft,
      statusLabel: this.statusLabel(student.daysLeft),
      seat: student.seat
        ? {
            id: student.seat.id,
            seatNumber: student.seat.seatNumber,
            status: student.seat.status
          }
        : null,
      payments: payments.map((payment) => ({
        id: payment.id,
        amount: Number(payment.amount),
        paidAt: payment.paidAt,
        createdAt: payment.createdAt
      }))
    };
  }

  static async listStudents(filters: StudentFilters): Promise<{
    items: any[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const data = await StudentsRepository.findAllFiltered(filters);

    const items = data.rows.map((student) => ({
      id: student.id,
      name: student.name,
      phone: student.phone,
      timing: student.timing,
      dueDate: student.dueDate,
      dueStatus: student.dueStatus,
      daysLeft: student.daysLeft,
      feesTotal: Number(student.feesTotal),
      remainingAmount: Number(student.remainingAmount),
      isUnpaid: Number(student.remainingAmount) > 0,
      seat: student.seat
        ? {
            id: student.seat.id,
            seatNumber: student.seat.seatNumber,
            status: student.seat.status
          }
        : null,
      statusLabel: this.statusLabel(student.daysLeft)
    }));

    return {
      items,
      pagination: {
        page: filters.page,
        limit: filters.limit,
        total: data.count,
        totalPages: Math.ceil(data.count / filters.limit)
      }
    };
  }

  static parseFilters(input: Record<string, unknown>): StudentFilters {
    const parseList = (value?: string): string[] | undefined => {
      if (!value) {
        return undefined;
      }
      return value
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    };

    const timing = parseList(typeof input.timing === 'string' ? input.timing : undefined);
    const dueStatus = parseList(typeof input.dueStatus === 'string' ? input.dueStatus : undefined);

    const page = Number(input.page ?? 1);
    const limit = Number(input.limit ?? 20);

    return {
      timing: timing?.filter((value): value is (typeof TIMINGS)[number] => TIMINGS.includes(value as any)),
      dueStatus: dueStatus?.filter(
        (value): value is (typeof DUE_STATUSES)[number] => DUE_STATUSES.includes(value as any)
      ),
      seatStatus:
        input.seatStatus === 'available' || input.seatStatus === 'occupied'
          ? (input.seatStatus as 'available' | 'occupied')
          : undefined,
      unpaidOnly: input.unpaidOnly === 'true' || input.unpaidOnly === true,
      dueDateFrom: typeof input.dueDateFrom === 'string' ? input.dueDateFrom : undefined,
      dueDateTo: typeof input.dueDateTo === 'string' ? input.dueDateTo : undefined,
      search: typeof input.search === 'string' && input.search.trim() ? input.search.trim() : undefined,
      page: Number.isFinite(page) && page > 0 ? page : 1,
      limit: Number.isFinite(limit) && limit > 0 ? Math.min(limit, 100) : 20
    };
  }

  static async recomputeDueStates(): Promise<{
    counts: { green: number; warn: number; red: number };
    changedStudents: Array<{ studentId: number; name: string; oldStatus: string; newStatus: string; daysLeft: number }>;
  }> {
    return sequelize.transaction(async (transaction) => {
      const students = await StudentsRepository.findAllForCron(transaction);
      const changedStudents: Array<{
        studentId: number;
        name: string;
        oldStatus: string;
        newStatus: string;
        daysLeft: number;
      }> = [];

      const counts = {
        green: 0,
        warn: 0,
        red: 0
      };

      for (const student of students) {
        const { daysLeft, dueStatus } = computeDueState(student.dueDate);
        const oldStatus = student.dueStatus;

        if (oldStatus !== dueStatus) {
          changedStudents.push({
            studentId: student.id,
            name: student.name,
            oldStatus,
            newStatus: dueStatus,
            daysLeft
          });
        }

        if (dueStatus === 'green') {
          counts.green += 1;
        } else if (dueStatus === 'warn') {
          counts.warn += 1;
        } else {
          counts.red += 1;
        }

        await student.update(
          {
            daysLeft,
            dueStatus
          },
          { transaction }
        );
      }

      return {
        counts,
        changedStudents
      };
    });
  }

  static statusLabel(daysLeft: number): string {
    if (daysLeft > 10) {
      return 'Safe';
    }

    if (daysLeft >= 5) {
      return 'Upcoming';
    }

    if (daysLeft >= 0) {
      return 'Urgent';
    }

    return 'Overdue';
  }
}
