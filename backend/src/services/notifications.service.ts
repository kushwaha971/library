import { NotificationsRepository } from '../repositories/notifications.repository';
import { runDueStatusCron } from '../cron/dueStatusCron';
import { notFound } from '../utils/errors';

export class NotificationsService {
  static async list(page: number, limit: number): Promise<{ items: any[]; pagination: any }> {
    const result = await NotificationsRepository.list(page, limit);

    return {
      items: result.rows.map((row) => ({
        id: row.id,
        payload: row.payload,
        isRead: row.isRead,
        lastRunAt: row.lastRunAt,
        createdAt: row.createdAt
      })),
      pagination: {
        page,
        limit,
        total: result.count,
        totalPages: Math.ceil(result.count / limit)
      }
    };
  }

  static async latest(): Promise<any> {
    const latest = await NotificationsRepository.latest();
    if (!latest) {
      return null;
    }

    return {
      id: latest.id,
      payload: latest.payload,
      isRead: latest.isRead,
      lastRunAt: latest.lastRunAt,
      createdAt: latest.createdAt
    };
  }

  static async markAsRead(id: number): Promise<void> {
    const existing = await NotificationsRepository.findById(id);
    if (!existing) {
      throw notFound('Notification not found');
    }

    await NotificationsRepository.markAsRead(id);
  }

  static async runNow(): Promise<any> {
    await runDueStatusCron();
    return this.latest();
  }
}
