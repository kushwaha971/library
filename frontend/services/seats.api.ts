import api from './http';
import { ApiResponse } from '@/types/api';
import { Seat } from '@/types/domain';

export const seatsApi = {
  async list(): Promise<Seat[]> {
    const response = await api.get<ApiResponse<Seat[]>>('/seats');
    return response.data.data;
  },

  async create(seatNumber: number): Promise<void> {
    await api.post('/seats', { seatNumber });
  },

  async update(id: number, seatNumber: number): Promise<void> {
    await api.put(`/seats/${id}`, { seatNumber });
  },

  async assign(seatId: number, studentId: number): Promise<void> {
    await api.post(`/seats/${seatId}/assign`, { studentId });
  },

  async move(sourceSeatId: number, targetSeatId: number): Promise<void> {
    await api.post(`/seats/${sourceSeatId}/move`, { targetSeatId });
  },

  async vacate(seatId: number): Promise<void> {
    await api.post(`/seats/${seatId}/vacate`);
  }
};
