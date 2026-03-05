import api from './http';
import { ApiResponse } from '@/types/api';
import { ReportSummary } from '@/types/domain';

export const reportsApi = {
  async summary(): Promise<ReportSummary> {
    const response = await api.get<ApiResponse<ReportSummary>>('/reports/summary');
    return response.data.data;
  }
};
