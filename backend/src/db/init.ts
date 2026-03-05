import { logger } from '../config/logger';
import { sequelize } from './sequelize';

let databaseReadyPromise: Promise<void> | null = null;

export const ensureDatabaseConnection = async (): Promise<void> => {
  if (!databaseReadyPromise) {
    databaseReadyPromise = sequelize.authenticate().then(() => {
      logger.info('Database connection established');
    });
  }

  try {
    await databaseReadyPromise;
  } catch (error) {
    databaseReadyPromise = null;
    throw error;
  }
};
