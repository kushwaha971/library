import api from './http';
import { ApiResponse } from '@/types/api';
import { NotificationItem, PaginationMeta } from '@/types/domain';

export const notificationsApi = {
  async list(page = 1, limit = 20): Promise<{ items: NotificationItem[]; meta: PaginationMeta }> {
    const response = await api.get<ApiResponse<NotificationItem[]>>('/notifications', {
      params: { page, limit }
    });

    const metaRaw = (response.data.meta ?? {}) as Record<string, unknown>;
    const meta: PaginationMeta = {
      page: Number(metaRaw.page ?? 1),
      limit: Number(metaRaw.limit ?? 20),
      total: Number(metaRaw.total ?? 0),
      totalPages: Number(metaRaw.totalPages ?? 0)
    };

    return {
      items: response.data.data,
      meta
    };
  },

  async latest(): Promise<NotificationItem | null> {
    const response = await api.get<ApiResponse<NotificationItem | null>>('/notifications/latest');
    return response.data.data;
  },

  async runNow(): Promise<NotificationItem | null> {
    const response = await api.post<ApiResponse<NotificationItem | null>>('/notifications/run-now');
    return response.data.data;
  },

  async markRead(id: number): Promise<void> {
    await api.post(`/notifications/${id}/read`);
  }
};
