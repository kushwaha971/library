import '../src/models';
import { app } from '../src/app';
import { logger } from '../src/config/logger';
import { ensureDatabaseConnection } from '../src/db/init';

const sendInternalError = (res: any): void => {
  res.statusCode = 500;
  res.setHeader('content-type', 'application/json');
  res.end(
    JSON.stringify({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Failed to initialize backend'
      }
    })
  );
};

export default async function handler(req: any, res: any): Promise<void> {
  try {
    await ensureDatabaseConnection();
    app(req, res);
  } catch (error) {
    logger.error({ err: error }, 'Backend initialization failed');
    sendInternalError(res);
  }
}
