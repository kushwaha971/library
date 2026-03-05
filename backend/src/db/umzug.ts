import path from 'path';
import { SequelizeStorage, Umzug } from 'umzug';
import { sequelize } from './sequelize';

const resolveGlob = (folder: string): [string, { cwd: string }] => {
  return ['*.{ts,js}', { cwd: path.join(__dirname, folder) }];
};

export const migrationRunner = new Umzug({
  migrations: {
    glob: resolveGlob('migrations')
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({
    sequelize,
    tableName: 'sequelize_meta_migrations'
  }),
  logger: console
});

export const seedRunner = new Umzug({
  migrations: {
    glob: resolveGlob('seeders')
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({
    sequelize,
    tableName: 'sequelize_meta_seeders'
  }),
  logger: console
});
