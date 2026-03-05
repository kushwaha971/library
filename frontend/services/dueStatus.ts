import { DueStatus } from '@/types/domain';

export const DUE_STATUS_ORDER: DueStatus[] = ['green', 'warn', 'red'];

export const DUE_STATUS_LABELS: Record<DueStatus, string> = {
  green: 'On Track',
  warn: 'Due Soon',
  red: 'Urgent'
};

export const dueStatusLabel = (status: string): string => {
  if (status === 'green' || status === 'warn' || status === 'red') {
    return DUE_STATUS_LABELS[status];
  }

  return status;
};
