import './models';
import { app } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { startDueStatusCron, runDueStatusCron } from './cron/dueStatusCron';
import { sequelize } from './db/sequelize';

const bootstrap = async (): Promise<void> => {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established');

    app.listen(env.PORT, () => {
      logger.info(`Backend running at http://localhost:${env.PORT}`);
      startDueStatusCron();

      // Keep due-state snapshots fresh on server boot.
      runDueStatusCron().catch((error) => {
        logger.error({ err: error }, 'Initial due status cron run failed');
      });
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to start server');
    process.exit(1);
  }
};

bootstrap();
