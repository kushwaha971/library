export type Timing = 'fulltime' | 'morning' | 'noon' | 'night';
export type DueStatus = 'green' | 'warn' | 'red';
export type SeatStatus = 'available' | 'occupied';

export interface Payment {
  id: number;
  studentId: number;
  amount: number;
  paidAt: string;
  createdAt?: string;
}

export interface StudentSeat {
  id: number;
  seatNumber: number;
  status: SeatStatus;
}

export interface Student {
  id: number;
  name: string;
  phone?: string | null;
  timing: Timing;
  feesTotal: number;
  feesFromDate: string;
  feesToDate: string;
  dueDate: string;
  remainingAmount: number;
  dueStatus: DueStatus;
  daysLeft: number;
  statusLabel: string;
  isUnpaid?: boolean;
  seat: StudentSeat | null;
}

export interface StudentDetail extends Student {
  payments: Payment[];
}

export interface Seat {
  id: number;
  seatNumber: number;
  status: SeatStatus;
  currentStudent: {
    id: number;
    name: string;
    timing: Timing;
    dueStatus: DueStatus;
    daysLeft: number;
  } | null;
}

export interface ReportSummary {
  totals: {
    totalStudents: number;
    totalSeats: number;
    occupiedSeats: number;
    availableSeats: number;
    totalCollected: number;
    totalPending: number;
  };
  breakdown: {
    timing: Array<{ timing: Timing; count: number }>;
    dueStatus: Array<{ dueStatus: DueStatus; count: number }>;
  };
}

export interface NotificationPayload {
  lastRunAt: string;
  counts: {
    green: number;
    warn: number;
    red: number;
  };
  changedStudents: Array<{
    studentId: number;
    name: string;
    oldStatus: string;
    newStatus: string;
    daysLeft: number;
  }>;
}

export interface NotificationItem {
  id: number;
  payload: NotificationPayload;
  isRead: boolean;
  lastRunAt: string;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
