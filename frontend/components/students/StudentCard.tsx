import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Student } from '@/types/domain';
import { formatCurrency, formatDate } from '@/services/format';

interface StudentCardProps {
  student: Student;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const dueTone = (status: string): 'green' | 'warn' | 'red' => {
  if (status === 'green') {
    return 'green';
  }
  if (status === 'warn') {
    return 'warn';
  }
  return 'red';
};

export const StudentCard = ({ student, onClick, onEdit, onDelete }: StudentCardProps) => {
  return (
    <Card onClick={onClick}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">{student.name}</h3>
          <p className="text-xs uppercase tracking-wide text-slate-500">{student.timing}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onEdit();
            }}
            className="inline-flex rounded-lg border border-slate-200 bg-white p-2 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            aria-label={`Edit ${student.name}`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 20h9" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M16.5 3.5a2.1 2.1 0 113 3L7 19l-4 1 1-4 12.5-12.5z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <Badge tone={dueTone(student.dueStatus)}>{student.statusLabel}</Badge>
        </div>
      </div>

      <div className="mt-3 space-y-1 text-sm text-slate-600">
        <p>Due: {formatDate(student.dueDate)}</p>
        <p>Remaining: {formatCurrency(student.remainingAmount)}</p>
        <p>
          Seat: {student.seat ? `${student.seat.seatNumber}` : 'Not assigned'} • Days left: {student.daysLeft}
        </p>
      </div>

      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete();
          }}
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200"
        >
          Delete
        </button>
      </div>
    </Card>
  );
};
