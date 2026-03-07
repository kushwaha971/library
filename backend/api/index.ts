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
    await import('../src/models');
    const [{ default: app }, { ensureDatabaseConnection }] = await Promise.all([
      import('../src/app'),
      import('../src/db/init')
    ]);

    await ensureDatabaseConnection();
    app(req, res);
  } catch (error) {
    console.error('Backend initialization failed', error);
    sendInternalError(res);
  }
}
