import cron from 'node-cron';
import { logger } from '../config/logger';
import { NotificationsRepository } from '../repositories/notifications.repository';
import { StudentsService } from '../services/students.service';

const NOTIFICATION_RETENTION_DAYS = 30;

export const runDueStatusCron = async (): Promise<void> => {
  const runTime = new Date();
  logger.info({ runTime: runTime.toISOString() }, 'Running due status cron');

  const recomputeResult = await StudentsService.recomputeDueStates();

  await NotificationsRepository.createNotification({
    lastRunAt: runTime.toISOString(),
    counts: recomputeResult.counts,
    changedStudents: recomputeResult.changedStudents
  });

  const prunedNotifications = await NotificationsRepository.deleteOlderThanDays(NOTIFICATION_RETENTION_DAYS);

  logger.info(
    {
      counts: recomputeResult.counts,
      changedStudents: recomputeResult.changedStudents.length,
      prunedNotifications,
      retentionDays: NOTIFICATION_RETENTION_DAYS
    },
    'Due status cron completed'
  );
};

export const startDueStatusCron = (): void => {
  cron.schedule(
    '0 1 * * *',
    async () => {
      try {
        await runDueStatusCron();
      } catch (error) {
        logger.error({ err: error }, 'Due status cron failed');
      }
    },
    {
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  );

  logger.info('Due status cron scheduled for 1:00 AM server time');
};
