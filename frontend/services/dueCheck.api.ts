import api from './http';
import { ApiResponse } from '@/types/api';
import { DueCheckSnapshot } from '@/types/domain';

export const dueCheckApi = {
  async runNow(): Promise<DueCheckSnapshot> {
    const response = await api.post<ApiResponse<DueCheckSnapshot>>('/due-check/run-now');
    return response.data.data;
  }
};
