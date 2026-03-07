import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { DueCheckSnapshot } from '@/types/domain';
import { formatDate } from '@/services/format';
import { DUE_STATUS_LABELS, dueStatusLabel } from '@/services/dueStatus';

interface AlertCardProps {
  snapshot: DueCheckSnapshot;
}

export const AlertCard = ({ snapshot }: AlertCardProps) => {
  const dueStudents = snapshot.dueStudents ?? [];

  return (
    <Card>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{formatDate(snapshot.generatedAt)}</h3>
        <Badge tone="neutral">Live</Badge>
      </div>

      <div className="mb-2 flex flex-wrap gap-2 text-xs">
        <Badge tone="green">{DUE_STATUS_LABELS.green} {snapshot.counts.green}</Badge>
        <Badge tone="warn">{DUE_STATUS_LABELS.warn} {snapshot.counts.warn}</Badge>
        <Badge tone="red">{DUE_STATUS_LABELS.red} {snapshot.counts.red}</Badge>
      </div>

      {dueStudents.length > 0 ? (
        <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
          {dueStudents.slice(0, 5).map((student) => (
            <div key={student.studentId} className="rounded-lg bg-slate-50 px-2.5 py-2 dark:bg-slate-950/70">
              <p className="font-semibold text-slate-800 dark:text-slate-100">{student.name}</p>
              <p className="text-xs">
                Seat {student.seatNumber ?? 'Unassigned'} •{' '}
                <span className={student.daysLeft < 0 ? 'font-semibold text-red-600 dark:text-red-300' : ''}>
                  Due {formatDate(student.dueDate)}
                </span>{' '}
                • {dueStatusLabel(student.dueStatus)}
              </p>
            </div>
          ))}
        </div>
      ) : snapshot.changedStudents.length > 0 ? (
        <div className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
          {snapshot.changedStudents.slice(0, 4).map((changed) => (
            <div key={changed.studentId} className="rounded-lg bg-slate-50 px-2.5 py-2 dark:bg-slate-950/70">
              <p className="font-semibold text-slate-800 dark:text-slate-100">{changed.name}</p>
              <p className="text-xs">
                Seat {changed.seatNumber ?? 'Unassigned'} • Due {formatDate(changed.dueDate)} • {dueStatusLabel(changed.newStatus)}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No student dues need attention in this run.</p>
      )}
    </Card>
  );
};
