import { QueryInterface } from 'sequelize';
import { MigrationFn } from 'umzug';

export const up: MigrationFn<QueryInterface> = async ({ context: queryInterface }) => {
  await queryInterface.sequelize.query(`ALTER TYPE "enum_students_timing" ADD VALUE IF NOT EXISTS 'morning';`);
};

export const down: MigrationFn<QueryInterface> = async () => {
  // PostgreSQL enums cannot safely remove values without rebuilding the type.
};
