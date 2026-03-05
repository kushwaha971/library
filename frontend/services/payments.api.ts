import api from './http';
import { ApiResponse } from '@/types/api';
import { Payment } from '@/types/domain';

export const paymentsApi = {
  async create(studentId: number, amount: number, paidAt: string): Promise<Payment> {
    const response = await api.post<ApiResponse<Payment>>('/payments', { studentId, amount, paidAt });
    return response.data.data;
  },

  async listByStudent(studentId: number): Promise<Payment[]> {
    const response = await api.get<ApiResponse<Payment[]>>(`/payments/student/${studentId}`);
    return response.data.data;
  }
};
