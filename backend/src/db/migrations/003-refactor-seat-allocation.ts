import { DataTypes, QueryInterface } from 'sequelize';
import { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = async ({ context: queryInterface }) => {
  await queryInterface.addColumn('students', 'seat_id', {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'seats',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  });

  await queryInterface.addIndex('students', ['seat_id']);

  await queryInterface.sequelize.query(`
    UPDATE students
    SET seat_id = seats.id
    FROM seats
    WHERE seats.current_student_id = students.id;
  `);

  await queryInterface.sequelize.query(`
    UPDATE students
    SET timing = 'noon'
    WHERE timing = 'night';
  `);

  await queryInterface.sequelize.query(`
    CREATE TYPE "enum_students_timing_new" AS ENUM ('fulltime', 'morning', 'noon');
    ALTER TABLE students
    ALTER COLUMN timing TYPE "enum_students_timing_new"
    USING timing::text::"enum_students_timing_new";
    DROP TYPE "enum_students_timing";
    ALTER TYPE "enum_students_timing_new" RENAME TO "enum_students_timing";
  `);

  await queryInterface.removeColumn('seats', 'current_student_id');
  await queryInterface.removeColumn('seats', 'status');
  await queryInterface.sequelize.query(`DROP TYPE IF EXISTS "enum_seats_status";`);
};

export const down: MigrationFn<QueryInterface> = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query(`CREATE TYPE "enum_seats_status" AS ENUM ('available', 'occupied');`);

  await queryInterface.addColumn('seats', 'status', {
    type: DataTypes.ENUM('available', 'occupied'),
    allowNull: false,
    defaultValue: 'available'
  });

  await queryInterface.addColumn('seats', 'current_student_id', {
    type: DataTypes.INTEGER,
    allowNull: true,
    unique: true,
    references: {
      model: 'students',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'SET NULL'
  });

  await queryInterface.sequelize.query(`
    WITH ranked_allocations AS (
      SELECT
        id,
        seat_id,
        ROW_NUMBER() OVER (
          PARTITION BY seat_id
          ORDER BY
            CASE timing
              WHEN 'fulltime' THEN 0
              WHEN 'morning' THEN 1
              ELSE 2
            END,
            id ASC
        ) AS row_number
      FROM students
      WHERE seat_id IS NOT NULL
    )
    UPDATE seats
    SET current_student_id = ranked_allocations.id,
        status = 'occupied'
    FROM ranked_allocations
    WHERE ranked_allocations.row_number = 1
      AND ranked_allocations.seat_id = seats.id;
  `);

  await queryInterface.sequelize.query(`
    CREATE TYPE "enum_students_timing_old" AS ENUM ('fulltime', 'morning', 'noon', 'night');
    ALTER TABLE students
    ALTER COLUMN timing TYPE "enum_students_timing_old"
    USING timing::text::"enum_students_timing_old";
    DROP TYPE "enum_students_timing";
    ALTER TYPE "enum_students_timing_old" RENAME TO "enum_students_timing";
  `);

  await queryInterface.removeIndex('students', ['seat_id']);
  await queryInterface.removeColumn('students', 'seat_id');
};
