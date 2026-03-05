import { QueryInterface } from 'sequelize';
import { MigrationFn } from 'umzug';
import { env } from '../../config/env';
import { computeDueState, toIsoDate } from '../../utils/date';

const now = new Date();

const buildStudent = (
  name: string,
  timing: 'fulltime' | 'morning' | 'noon' | 'night',
  feesTotal: number,
  paidAmount: number,
  dueDateOffsetDays: number,
  phone?: string
) => {
  const dueDate = new Date(now);
  dueDate.setDate(dueDate.getDate() + dueDateOffsetDays);

  const fromDate = new Date(now);
  fromDate.setDate(fromDate.getDate() - 15);

  const toDate = new Date(dueDate);

  const dueState = computeDueState(toIsoDate(dueDate));

  return {
    name,
    phone: phone ?? null,
    timing,
    fees_total: feesTotal,
    fees_from_date: toIsoDate(fromDate),
    fees_to_date: toIsoDate(toDate),
    due_date: toIsoDate(toDate),
    remaining_amount: Math.max(feesTotal - paidAmount, 0),
    due_status: dueState.dueStatus,
    days_left: dueState.daysLeft,
    created_at: now,
    updated_at: now,
    paidAmount
  };
};

export const up: MigrationFn<QueryInterface> = async ({ context: queryInterface }) => {
  const seatsCount = env.SEATS_COUNT;

  const seats = Array.from({ length: seatsCount }).map((_, index) => ({
    seat_number: index + 1,
    status: 'available',
    current_student_id: null,
    created_at: now,
    updated_at: now
  }));

  await queryInterface.bulkInsert('seats', seats);

  const studentSeedRows = [
    buildStudent('Aarav Singh', 'fulltime', 3500, 2000, 18, '9876543210'),
    buildStudent('Myra Joshi', 'morning', 3200, 1200, 12, '9123456780'),
    buildStudent('Diya Verma', 'noon', 3000, 1000, 8, '9988776655'),
    buildStudent('Kabir Sharma', 'night', 2800, 0, 3, '9090909090')
  ];

  const studentsToInsert = studentSeedRows.map((student) => {
    const { paidAmount, ...rest } = student;
    return rest;
  });

  await queryInterface.bulkInsert('students', studentsToInsert);

  const [students]: any = await queryInterface.sequelize.query(
    'SELECT id, name FROM students WHERE name IN (:names) ORDER BY id ASC',
    {
      replacements: { names: studentSeedRows.map((s) => s.name) }
    }
  );

  const studentIdMap = new Map<string, number>();
  for (const row of students) {
    studentIdMap.set(row.name, row.id);
  }

  const payments = studentSeedRows
    .filter((student) => student.paidAmount > 0)
    .map((student) => ({
      student_id: studentIdMap.get(student.name),
      amount: student.paidAmount,
      paid_at: toIsoDate(now),
      created_at: now,
      updated_at: now
    }))
    .filter((payment) => typeof payment.student_id === 'number');

  if (payments.length > 0) {
    await queryInterface.bulkInsert('payments', payments as any[]);
  }

  const firstStudentId = studentIdMap.get('Aarav Singh');
  const secondStudentId = studentIdMap.get('Diya Verma');

  if (firstStudentId) {
    await queryInterface.sequelize.query(
      `UPDATE seats SET status = 'occupied', current_student_id = :studentId, updated_at = NOW() WHERE seat_number = 1`,
      {
        replacements: { studentId: firstStudentId }
      }
    );
  }

  if (secondStudentId) {
    await queryInterface.sequelize.query(
      `UPDATE seats SET status = 'occupied', current_student_id = :studentId, updated_at = NOW() WHERE seat_number = 2`,
      {
        replacements: { studentId: secondStudentId }
      }
    );
  }
};

export const down: MigrationFn<QueryInterface> = async ({ context: queryInterface }) => {
  await queryInterface.bulkDelete('payments', {}, {});
  await queryInterface.bulkDelete('seats', {}, {});
  await queryInterface.bulkDelete('students', {}, {});
  await queryInterface.bulkDelete('notifications', {}, {});
};
