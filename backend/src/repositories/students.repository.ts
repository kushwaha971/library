import { FindAndCountOptions, Op, Transaction, WhereOptions, fn, col } from 'sequelize';
import { Student } from '../models/Student';
import { Seat } from '../models/Seat';
import { Payment } from '../models/Payment';
import { DueStatus, Timing } from '../constants/enums';

export interface StudentFilters {
  timing?: Timing[];
  dueStatus?: DueStatus[];
  seatStatus?: 'occupied' | 'available';
  unpaidOnly?: boolean;
  dueDateFrom?: string;
  dueDateTo?: string;
  search?: string;
  page: number;
  limit: number;
}

export class StudentsRepository {
  static async createStudent(payload: Partial<Student>, transaction?: Transaction): Promise<Student> {
    return Student.create(payload as any, { transaction });
  }

  static async findById(id: number, transaction?: Transaction): Promise<Student | null> {
    return Student.findByPk(id, { transaction });
  }

  static async findByIdWithDetails(id: number): Promise<Student | null> {
    return Student.findByPk(id, {
      include: [
        {
          model: Seat,
          as: 'seat',
          include: [
            {
              model: Student,
              as: 'occupants',
              required: false
            }
          ]
        },
        {
          model: Payment,
          as: 'payments',
          order: [['paidAt', 'DESC']]
        }
      ]
    });
  }

  static async updateStudent(id: number, payload: Partial<Student>, transaction?: Transaction): Promise<void> {
    await Student.update(payload as any, { where: { id }, transaction });
  }

  static async deleteStudent(id: number, transaction?: Transaction): Promise<void> {
    await Student.destroy({ where: { id }, transaction });
  }

  static async findAllFiltered(filters: StudentFilters): Promise<{ rows: Student[]; count: number }> {
    const where: WhereOptions = {};

    if (filters.timing?.length) {
      where.timing = { [Op.in]: filters.timing };
    }

    if (filters.dueStatus?.length) {
      where.dueStatus = { [Op.in]: filters.dueStatus };
    }

    if (filters.unpaidOnly) {
      where.remainingAmount = { [Op.gt]: 0 };
    }

    if (filters.search) {
      where.name = { [Op.iLike]: `%${filters.search}%` };
    }

    if (filters.dueDateFrom || filters.dueDateTo) {
      const dateWhere: Record<string, string> = {};
      if (filters.dueDateFrom) {
        dateWhere[Op.gte as unknown as string] = filters.dueDateFrom;
      }
      if (filters.dueDateTo) {
        dateWhere[Op.lte as unknown as string] = filters.dueDateTo;
      }
      where.dueDate = dateWhere as any;
    }

    const includeSeat = {
      model: Seat,
      as: 'seat',
      include: [
        {
          model: Student,
          as: 'occupants',
          required: false
        }
      ],
      required: filters.seatStatus === 'occupied'
    };

    const options: FindAndCountOptions = {
      where,
      include: [includeSeat],
      order: [['createdAt', 'DESC']],
      limit: filters.limit,
      offset: (filters.page - 1) * filters.limit,
      distinct: true,
      subQuery: false
    };

    if (filters.seatStatus === 'available') {
      options.where = {
        ...where,
        [Op.and]: [
          where,
          {
            [Op.or]: [
              {
                '$seat.id$': {
                  [Op.is]: null
                }
              }
            ]
          }
        ]
      };
    }

    return Student.findAndCountAll(options);
  }

  static async findAllForCron(transaction?: Transaction): Promise<Student[]> {
    return Student.findAll({
      include: [
        {
          model: Seat,
          as: 'seat',
          required: false
        }
      ],
      transaction
    });
  }

  static async sumPayments(studentId: number, transaction?: Transaction): Promise<number> {
    const value = await Payment.sum('amount', {
      where: { studentId },
      transaction
    });

    return Number(value ?? 0);
  }

  static async countByTiming(): Promise<Array<{ timing: Timing; count: number }>> {
    const rows = await Student.findAll({
      attributes: ['timing', [fn('COUNT', col('id')), 'count']],
      group: ['timing'],
      where: {
        timing: {
          [Op.in]: ['fulltime', 'morning', 'noon']
        }
      }
    });

    return rows.map((row) => ({
      timing: row.timing,
      count: Number(row.get('count'))
    }));
  }

  static async countByDueStatus(): Promise<Array<{ dueStatus: DueStatus; count: number }>> {
    const rows = await Student.findAll({
      attributes: ['dueStatus', [fn('COUNT', col('id')), 'count']],
      group: ['dueStatus']
    });

    return rows.map((row) => ({
      dueStatus: row.dueStatus,
      count: Number(row.get('count'))
    }));
  }

  static async sumRemaining(): Promise<number> {
    const value = await Student.sum('remainingAmount');
    return Number(value ?? 0);
  }
}
