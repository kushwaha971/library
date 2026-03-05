import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { Student } from '@/types/domain';
import { formatCurrency, formatDate } from '@/services/format';

interface StudentCardProps {
  student: Student;
  onClick: () => void;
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

export const StudentCard = ({ student, onClick }: StudentCardProps) => {
  return (
    <Card onClick={onClick}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">{student.name}</h3>
          <p className="text-xs uppercase tracking-wide text-slate-500">{student.timing}</p>
        </div>
        <Badge tone={dueTone(student.dueStatus)}>{student.statusLabel}</Badge>
      </div>

      <div className="mt-3 space-y-1 text-sm text-slate-600">
        <p>Due: {formatDate(student.dueDate)}</p>
        <p>Remaining: {formatCurrency(student.remainingAmount)}</p>
        <p>
          Seat: {student.seat ? `#${student.seat.seatNumber}` : 'Not assigned'} • Days left: {student.daysLeft}
        </p>
      </div>
    </Card>
  );
};
