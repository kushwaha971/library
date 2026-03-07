import { QueryInterface } from 'sequelize';
import { MigrationFn } from 'umzug';
import { computeDueState, toIsoDate } from '../../utils/date';

const now = new Date();
const TOTAL_SEATS = 32;

type Timing = 'fulltime' | 'morning' | 'noon';

interface SeedStudent {
  name: string;
  timing: Timing;
  seatNumber?: number;
  phone?: string | null;
  feesTotal: number;
  dueDateOffsetDays: number;
  payments: Array<{
    amount: number;
    paidAtOffsetDays: number;
  }>;
}

const buildStudentRow = (student: SeedStudent) => {
  const dueDate = new Date(now);
  dueDate.setDate(dueDate.getDate() + student.dueDateOffsetDays);

  const fromDate = new Date(now);
  fromDate.setDate(fromDate.getDate() - 15);

  const toDate = new Date(dueDate);
  const paidTotal = student.payments.reduce((sum, payment) => sum + payment.amount, 0);
  const dueState = computeDueState(toIsoDate(dueDate));

  return {
    name: student.name,
    phone: student.phone ?? null,
    timing: student.timing,
    fees_total: student.feesTotal,
    fees_from_date: toIsoDate(fromDate),
    fees_to_date: toIsoDate(toDate),
    due_date: toIsoDate(toDate),
    remaining_amount: Math.max(student.feesTotal - paidTotal, 0),
    due_status: dueState.dueStatus,
    days_left: dueState.daysLeft,
    created_at: now,
    updated_at: now
  };
};

const studentSeeds: SeedStudent[] = [
  { name: 'Aarav Singh', timing: 'fulltime', seatNumber: 1, phone: '9876543210', feesTotal: 3600, dueDateOffsetDays: 24, payments: [{ amount: 1800, paidAtOffsetDays: -20 }, { amount: 1800, paidAtOffsetDays: -5 }] },
  { name: 'Myra Joshi', timing: 'morning', seatNumber: 2, phone: '9123456780', feesTotal: 3200, dueDateOffsetDays: 18, payments: [{ amount: 1200, paidAtOffsetDays: -12 }] },
  { name: 'Diya Verma', timing: 'noon', seatNumber: 2, phone: '9988776655', feesTotal: 3000, dueDateOffsetDays: 12, payments: [{ amount: 1500, paidAtOffsetDays: -9 }] },
  { name: 'Kabir Sharma', timing: 'morning', seatNumber: 3, phone: '9090909090', feesTotal: 2800, dueDateOffsetDays: 10, payments: [] },
  { name: 'Sana Khan', timing: 'noon', seatNumber: 4, phone: '9012345678', feesTotal: 2800, dueDateOffsetDays: 4, payments: [{ amount: 1000, paidAtOffsetDays: -6 }] },
  { name: 'Priya Singh', timing: 'fulltime', seatNumber: 5, phone: '9785612340', feesTotal: 4000, dueDateOffsetDays: -3, payments: [] },
  { name: 'Rahul Sharma', timing: 'morning', seatNumber: 6, phone: '9812312312', feesTotal: 3100, dueDateOffsetDays: 5, payments: [{ amount: 500, paidAtOffsetDays: -7 }] },
  { name: 'Ankit Verma', timing: 'noon', seatNumber: 6, phone: '9823412341', feesTotal: 3100, dueDateOffsetDays: 5, payments: [{ amount: 1700, paidAtOffsetDays: -3 }] },
  { name: 'Neha Patel', timing: 'fulltime', seatNumber: 7, phone: '9765432101', feesTotal: 4200, dueDateOffsetDays: 30, payments: [{ amount: 2100, paidAtOffsetDays: -15 }] },
  { name: 'Isha Nair', timing: 'morning', seatNumber: 8, phone: null, feesTotal: 2600, dueDateOffsetDays: 15, payments: [{ amount: 2600, paidAtOffsetDays: -2 }] },
  { name: 'Dev Arora', timing: 'noon', seatNumber: 8, phone: '9654321098', feesTotal: 2600, dueDateOffsetDays: 16, payments: [{ amount: 1300, paidAtOffsetDays: -4 }] },
  { name: 'Ritu Jain', timing: 'fulltime', seatNumber: 9, phone: '9643210987', feesTotal: 3500, dueDateOffsetDays: 9, payments: [{ amount: 2500, paidAtOffsetDays: -10 }] },
  { name: 'Zoya Ali', timing: 'morning', seatNumber: 10, phone: '9632109876', feesTotal: 2400, dueDateOffsetDays: 0, payments: [] },
  { name: 'Aman Saxena', timing: 'noon', seatNumber: 10, phone: '9621098765', feesTotal: 2400, dueDateOffsetDays: -1, payments: [{ amount: 1200, paidAtOffsetDays: -1 }] },
  { name: 'Mehul Das', timing: 'fulltime', seatNumber: 11, phone: '9610987654', feesTotal: 3900, dueDateOffsetDays: 7, payments: [{ amount: 1000, paidAtOffsetDays: -8 }, { amount: 500, paidAtOffsetDays: -2 }] },
  { name: 'Naina Roy', timing: 'morning', seatNumber: 12, phone: '9609876543', feesTotal: 2700, dueDateOffsetDays: 21, payments: [{ amount: 900, paidAtOffsetDays: -11 }] },
  { name: 'Aditya Kulkarni', timing: 'noon', seatNumber: 13, phone: '9598765432', feesTotal: 2750, dueDateOffsetDays: 11, payments: [] },
  { name: 'Pooja Mehta', timing: 'morning', phone: '9587654321', feesTotal: 2900, dueDateOffsetDays: 20, payments: [] },
  { name: 'Mohit Gupta', timing: 'noon', phone: '9576543210', feesTotal: 2900, dueDateOffsetDays: 8, payments: [{ amount: 1450, paidAtOffsetDays: -7 }] },
  { name: 'Karan Malhotra', timing: 'fulltime', phone: '9565432109', feesTotal: 4100, dueDateOffsetDays: 14, payments: [{ amount: 2000, paidAtOffsetDays: -10 }] },
  { name: 'Tanvi Rao', timing: 'morning', phone: '9554321098', feesTotal: 2500, dueDateOffsetDays: 6, payments: [] },
  { name: 'Laksh Gupta', timing: 'noon', phone: '9543210987', feesTotal: 2500, dueDateOffsetDays: 3, payments: [] }
];

export const up: MigrationFn<QueryInterface> = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query('TRUNCATE TABLE payments, students, seats RESTART IDENTITY CASCADE;');

  const seats = Array.from({ length: TOTAL_SEATS }).map((_, index) => ({
    seat_number: index + 1,
    created_at: now,
    updated_at: now
  }));

  await queryInterface.bulkInsert('seats', seats);
  await queryInterface.bulkInsert('students', studentSeeds.map(buildStudentRow));

  const [students]: any = await queryInterface.sequelize.query(
    'SELECT id, name FROM students WHERE name IN (:names) ORDER BY id ASC',
    {
      replacements: { names: studentSeeds.map((student) => student.name) }
    }
  );

  const [seatsFromDb]: any = await queryInterface.sequelize.query(
    'SELECT id, seat_number FROM seats WHERE seat_number BETWEEN 1 AND :limit ORDER BY seat_number ASC',
    {
      replacements: { limit: TOTAL_SEATS }
    }
  );

  const studentIdByName = new Map<string, number>();
  for (const row of students) {
    studentIdByName.set(row.name, row.id);
  }

  const seatIdByNumber = new Map<number, number>();
  for (const row of seatsFromDb) {
    seatIdByNumber.set(row.seat_number, row.id);
  }

  const seatAssignments = studentSeeds
    .filter((student) => typeof student.seatNumber === 'number')
    .map((student) => ({
      studentId: studentIdByName.get(student.name),
      seatId: seatIdByNumber.get(student.seatNumber!)
    }))
    .filter((assignment) => typeof assignment.studentId === 'number' && typeof assignment.seatId === 'number');

  for (const assignment of seatAssignments) {
    await queryInterface.sequelize.query(
      'UPDATE students SET seat_id = :seatId, updated_at = NOW() WHERE id = :studentId',
      {
        replacements: assignment
      }
    );
  }

  const payments = studentSeeds.flatMap((student) => {
    const studentId = studentIdByName.get(student.name);
    if (!studentId) {
      return [];
    }

    return student.payments.map((payment) => {
      const paidAt = new Date(now);
      paidAt.setDate(paidAt.getDate() + payment.paidAtOffsetDays);

      return {
        student_id: studentId,
        amount: payment.amount,
        paid_at: toIsoDate(paidAt),
        created_at: now,
        updated_at: now
      };
    });
  });

  if (payments.length > 0) {
    await queryInterface.bulkInsert('payments', payments);
  }
};

export const down: MigrationFn<QueryInterface> = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query('TRUNCATE TABLE payments, students, seats RESTART IDENTITY CASCADE;');
};
