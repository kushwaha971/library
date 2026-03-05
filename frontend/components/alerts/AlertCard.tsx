import { Badge } from '@/components/common/Badge';
import { Card } from '@/components/common/Card';
import { NotificationItem } from '@/types/domain';
import { formatDate } from '@/services/format';
import { DUE_STATUS_LABELS, dueStatusLabel } from '@/services/dueStatus';

interface AlertCardProps {
  item: NotificationItem;
  onMarkRead: (id: number) => void;
}

export const AlertCard = ({ item, onMarkRead }: AlertCardProps) => {
  return (
    <Card>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{formatDate(item.lastRunAt)}</h3>
        <Badge tone={item.isRead ? 'neutral' : 'warn'}>{item.isRead ? 'Read' : 'New'}</Badge>
      </div>

      <div className="mb-2 flex flex-wrap gap-2 text-xs">
        <Badge tone="green">{DUE_STATUS_LABELS.green} {item.payload.counts.green}</Badge>
        <Badge tone="warn">{DUE_STATUS_LABELS.warn} {item.payload.counts.warn}</Badge>
        <Badge tone="red">{DUE_STATUS_LABELS.red} {item.payload.counts.red}</Badge>
      </div>

      {item.payload.changedStudents.length > 0 ? (
        <div className="space-y-1 text-sm text-slate-600">
          {item.payload.changedStudents.slice(0, 4).map((changed) => (
            <p key={`${item.id}-${changed.studentId}`}>
              {changed.name}: {dueStatusLabel(changed.oldStatus)} to {dueStatusLabel(changed.newStatus)} ({changed.daysLeft}d)
            </p>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500">No status changes in this run.</p>
      )}

      {!item.isRead ? (
        <button
          className="mt-3 min-h-[44px] w-full rounded-xl border border-brand-200 bg-brand-50 text-sm font-semibold text-brand-700"
          onClick={() => onMarkRead(item.id)}
          type="button"
        >
          Mark as read
        </button>
      ) : null}
    </Card>
  );
};
