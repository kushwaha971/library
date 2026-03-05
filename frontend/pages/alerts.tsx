import { useEffect } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { AlertCard } from '@/components/alerts/AlertCard';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { fetchLatestNotification, fetchNotifications, markNotificationRead } from '@/store/slices/notificationsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { formatDate } from '@/services/format';
import { DUE_STATUS_LABELS } from '@/services/dueStatus';
import { notificationsApi } from '@/services/notifications.api';

export default function AlertsPage() {
  const dispatch = useAppDispatch();
  const { items, latest, pagination, loading, error } = useAppSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchLatestNotification());
    dispatch(fetchNotifications({ page: 1, limit: 20 }));
  }, [dispatch]);

  const handleMarkRead = async (id: number) => {
    const result = await dispatch(markNotificationRead(id));
    if (markNotificationRead.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Marked as read', tone: 'success' }));
    } else {
      dispatch(addToast({ title: 'Failed to mark as read', tone: 'error' }));
    }
  };

  const handleRunNow = async () => {
    try {
      const latestRun = await notificationsApi.runNow();
      const counts = latestRun?.payload.counts;
      const message = counts
        ? `${DUE_STATUS_LABELS.green}: ${counts.green} • ${DUE_STATUS_LABELS.warn}: ${counts.warn} • ${DUE_STATUS_LABELS.red}: ${counts.red}`
        : 'Latest notification updated';

      dispatch(addToast({ title: 'Due check completed', message, tone: 'success' }));
      dispatch(fetchLatestNotification());
      dispatch(fetchNotifications({ page: 1, limit: 20 }));
    } catch (error) {
      dispatch(
        addToast({
          title: 'Failed to run due check',
          message: error instanceof Error ? error.message : 'Unknown error',
          tone: 'error'
        })
      );
    }
  };

  return (
    <AppShell title="Alerts">
      <button
        type="button"
        className="mb-3 min-h-[44px] w-full rounded-xl bg-brand-500 text-sm font-semibold text-white"
        onClick={handleRunNow}
      >
        Run Due Check Now
      </button>

      {latest ? (
        <Card className="mb-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Last Cron Run</p>
          <p className="mt-1 text-lg font-semibold">{formatDate(latest.lastRunAt)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="green">{DUE_STATUS_LABELS.green} {latest.payload.counts.green}</Badge>
            <Badge tone="warn">{DUE_STATUS_LABELS.warn} {latest.payload.counts.warn}</Badge>
            <Badge tone="red">{DUE_STATUS_LABELS.red} {latest.payload.counts.red}</Badge>
          </div>
        </Card>
      ) : (
        <Card className="mb-4">
          <p className="text-sm text-slate-500">No cron notifications yet.</p>
        </Card>
      )}

      {loading && items.length === 0 ? <p className="text-sm text-slate-500">Loading alerts...</p> : null}
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

      <div className="space-y-3">
        {items.map((item) => (
          <AlertCard key={item.id} item={item} onMarkRead={handleMarkRead} />
        ))}
      </div>

      {pagination.page < pagination.totalPages ? (
        <button
          type="button"
          className="mt-4 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white text-sm font-semibold"
          onClick={() => dispatch(fetchNotifications({ page: pagination.page + 1, limit: pagination.limit, append: true }))}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Load More'}
        </button>
      ) : null}
    </AppShell>
  );
}
