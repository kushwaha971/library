import { DueStatus } from '../constants/enums';

const toStartOfDay = (date: Date): Date => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const parseDateInput = (input: Date | string): Date => {
  if (input instanceof Date) {
    return input;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const parts = input.split('-').map(Number);
    const year = parts[0];
    const month = parts[1];
    const day = parts[2];

    if (year === undefined || month === undefined || day === undefined) {
      return new Date(input);
    }

    return new Date(year, month - 1, day);
  }

  return new Date(input);
};

export const calculateDaysLeft = (dueDateInput: Date | string): number => {
  const today = toStartOfDay(new Date());
  const dueDate = toStartOfDay(parseDateInput(dueDateInput));
  const diffMs = dueDate.getTime() - today.getTime();
  return Math.floor(diffMs / (1000 * 60 * 60 * 24));
};

export const deriveDueStatus = (daysLeft: number): DueStatus => {
  if (daysLeft > 10) {
    return 'green';
  }

  if (daysLeft >= 5) {
    return 'warn';
  }

  return 'red';
};

export const computeDueState = (dueDateInput: Date | string): { daysLeft: number; dueStatus: DueStatus } => {
  const daysLeft = calculateDaysLeft(dueDateInput);
  return {
    daysLeft,
    dueStatus: deriveDueStatus(daysLeft)
  };
};

export const toIsoDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
};
