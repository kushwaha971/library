import './models';
import { app } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { ensureDatabaseConnection } from './db/init';

const bootstrap = async (): Promise<void> => {
  try {
    await ensureDatabaseConnection();

    app.listen(env.PORT, () => {
      logger.info(`Backend running at http://localhost:${env.PORT}`);
    });
  } catch (error) {
    logger.error({ err: error }, 'Failed to start server');
    process.exit(1);
  }
};

bootstrap();
