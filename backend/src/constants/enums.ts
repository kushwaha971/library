export const TIMINGS = ['fulltime', 'morning', 'noon', 'night'] as const;
export type Timing = (typeof TIMINGS)[number];

export const DUE_STATUSES = ['green', 'warn', 'red'] as const;
export type DueStatus = (typeof DUE_STATUSES)[number];

export const SEAT_STATUSES = ['available', 'occupied'] as const;
export type SeatStatus = (typeof SEAT_STATUSES)[number];
