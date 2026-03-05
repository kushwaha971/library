import api from './http';
import { ApiResponse } from '@/types/api';
import { PaginationMeta, Student, StudentDetail } from '@/types/domain';

export interface StudentFilters {
  timing?: string;
  dueStatus?: string;
  seatStatus?: 'available' | 'occupied';
  unpaidOnly?: boolean;
  dueDateFrom?: string;
  dueDateTo?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CreateStudentPayload {
  name: string;
  phone?: string;
  timing: 'fulltime' | 'morning' | 'noon' | 'night';
  seatId?: number;
  feesTotal: number;
  paidAmount: number;
  feesFromDate: string;
  feesToDate: string;
  dueDate?: string;
}

export interface UpdateStudentPayload extends Partial<CreateStudentPayload> {}

export const studentsApi = {
  async list(filters: StudentFilters): Promise<{ items: Student[]; meta: PaginationMeta }> {
    const response = await api.get<ApiResponse<Student[]>>('/students', {
      params: {
        ...filters,
        unpaidOnly: filters.unpaidOnly ? 'true' : undefined
      }
    });

    const metaRaw = (response.data.meta ?? {}) as Record<string, unknown>;
    const meta: PaginationMeta = {
      page: Number(metaRaw.page ?? 1),
      limit: Number(metaRaw.limit ?? 10),
      total: Number(metaRaw.total ?? 0),
      totalPages: Number(metaRaw.totalPages ?? 0)
    };

    return {
      items: response.data.data,
      meta
    };
  },

  async getById(id: number): Promise<StudentDetail> {
    const response = await api.get<ApiResponse<StudentDetail>>(`/students/${id}`);
    return response.data.data;
  },

  async create(payload: CreateStudentPayload): Promise<StudentDetail> {
    const response = await api.post<ApiResponse<StudentDetail>>('/students', payload);
    return response.data.data;
  },

  async update(id: number, payload: UpdateStudentPayload): Promise<StudentDetail> {
    const response = await api.put<ApiResponse<StudentDetail>>(`/students/${id}`, payload);
    return response.data.data;
  },

  async remove(id: number): Promise<void> {
    await api.delete(`/students/${id}`);
  }
};
