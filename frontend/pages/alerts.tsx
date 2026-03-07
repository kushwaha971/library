import { useEffect } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { AlertCard } from '@/components/alerts/AlertCard';
import { useAppDispatch } from '@/hooks/redux';
import { addToast } from '@/store/slices/uiSlice';
import { formatDate } from '@/services/format';
import { DUE_STATUS_LABELS } from '@/services/dueStatus';
import { dueCheckApi } from '@/services/dueCheck.api';
import { DueCheckSnapshot } from '@/types/domain';
import { useState } from 'react';

export default function AlertsPage() {
  const dispatch = useAppDispatch();
  const [snapshot, setSnapshot] = useState<DueCheckSnapshot | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRunNow = async () => {
    try {
      setLoading(true);
      const nextSnapshot = await dueCheckApi.runNow();
      setSnapshot(nextSnapshot);
      const counts = nextSnapshot?.counts;
      const message = counts
        ? `${DUE_STATUS_LABELS.green}: ${counts.green} • ${DUE_STATUS_LABELS.warn}: ${counts.warn} • ${DUE_STATUS_LABELS.red}: ${counts.red}`
        : 'Due check completed';

      dispatch(addToast({ title: 'Due check completed', message, tone: 'success' }));
    } catch (error) {
      dispatch(
        addToast({
          title: 'Failed to run due check',
          message: error instanceof Error ? error.message : 'Unknown error',
          tone: 'error'
        })
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell title="Alerts">
      <button
        type="button"
        className="mb-3 min-h-[44px] w-full rounded-xl bg-brand-500 text-sm font-semibold text-white disabled:opacity-60"
        onClick={handleRunNow}
        disabled={loading}
      >
        {loading ? 'Running Due Check...' : 'Run Due Check Now'}
      </button>

      {snapshot ? (
        <Card className="mb-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Latest Due Check</p>
          <p className="mt-1 text-lg font-semibold">{formatDate(snapshot.generatedAt)}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Badge tone="green">{DUE_STATUS_LABELS.green} {snapshot.counts.green}</Badge>
            <Badge tone="warn">{DUE_STATUS_LABELS.warn} {snapshot.counts.warn}</Badge>
            <Badge tone="red">{DUE_STATUS_LABELS.red} {snapshot.counts.red}</Badge>
          </div>
        </Card>
      ) : (
        <Card className="mb-4">
          <p className="text-sm text-slate-500">Run Due Check to see current student due dates.</p>
        </Card>
      )}

      {snapshot ? <AlertCard snapshot={snapshot} /> : null}
    </AppShell>
  );
}
