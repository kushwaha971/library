import { Op, Transaction } from 'sequelize';
import { Notification, NotificationPayload } from '../models/Notification';

export class NotificationsRepository {
  static async createNotification(payload: NotificationPayload, transaction?: Transaction): Promise<Notification> {
    return Notification.create(
      {
        payload,
        lastRunAt: payload.lastRunAt,
        isRead: false
      },
      { transaction }
    );
  }

  static async list(page: number, limit: number): Promise<{ rows: Notification[]; count: number }> {
    return Notification.findAndCountAll({
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit
    });
  }

  static async latest(): Promise<Notification | null> {
    return Notification.findOne({
      order: [['createdAt', 'DESC']]
    });
  }

  static async findById(id: number): Promise<Notification | null> {
    return Notification.findByPk(id);
  }

  static async markAsRead(id: number): Promise<void> {
    await Notification.update(
      {
        isRead: true
      },
      {
        where: { id }
      }
    );
  }

  static async deleteOlderThanDays(days: number, transaction?: Transaction): Promise<number> {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    const deleted = await Notification.destroy({
      where: {
        createdAt: {
          [Op.lt]: cutoff
        }
      },
      transaction
    });

    return deleted;
  }
}
