export type Timing = 'fulltime' | 'morning' | 'noon';
export type DueStatus = 'green' | 'warn' | 'red';
export type SeatStatus = 'available' | 'partial' | 'full';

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

export interface SeatOccupant {
  id: number;
  name: string;
  timing: Timing;
  dueStatus: DueStatus;
  daysLeft: number;
}

export interface Seat {
  id: number;
  seatNumber: number;
  status: SeatStatus;
  availability: {
    fulltime: boolean;
    morning: boolean;
    noon: boolean;
  };
  occupants: SeatOccupant[];
}

export interface ReportSummary {
  totals: {
    totalStudents: number;
    totalSeats: number;
    occupiedSeats: number;
    availableSeats: number;
    partialSeats: number;
    fullSeats: number;
    totalCollected: number;
    totalPending: number;
  };
  breakdown: {
    timing: Array<{ timing: Timing; count: number }>;
    dueStatus: Array<{ dueStatus: DueStatus; count: number }>;
    seatStatus: Array<{ status: SeatStatus; count: number }>;
  };
}

export interface DueCheckStudent {
  studentId: number;
  name: string;
  seatNumber: number | null;
  dueDate: string;
  dueStatus: string;
  daysLeft: number;
}

export interface DueCheckSnapshot {
  generatedAt: string;
  counts: {
    green: number;
    warn: number;
    red: number;
  };
  changedStudents: Array<{
    studentId: number;
    name: string;
    seatNumber: number | null;
    dueDate: string;
    oldStatus: string;
    newStatus: string;
    daysLeft: number;
  }>;
  dueStudents: DueCheckStudent[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
