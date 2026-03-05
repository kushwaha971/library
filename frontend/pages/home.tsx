import { useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SummaryCard } from '@/components/home/SummaryCard';
import { Card } from '@/components/common/Card';
import { reportsApi } from '@/services/reports.api';
import { DueStatus, ReportSummary } from '@/types/domain';
import { formatCurrency } from '@/services/format';
import { DUE_STATUS_LABELS } from '@/services/dueStatus';

export default function HomePage() {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await reportsApi.summary();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const action = (
    <button
      type="button"
      onClick={fetchSummary}
      className="min-h-[44px] rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white"
    >
      Refresh
    </button>
  );

  const timingMap = useMemo(() => {
    const map: Record<string, number> = { fulltime: 0, morning: 0, noon: 0, night: 0 };
    summary?.breakdown.timing.forEach((item) => {
      map[item.timing] = item.count;
    });
    return map;
  }, [summary]);

  const dueMap = useMemo(() => {
    const map: Record<DueStatus, number> = { green: 0, warn: 0, red: 0 };
    summary?.breakdown.dueStatus.forEach((item) => {
      map[item.dueStatus] = item.count;
    });
    return map;
  }, [summary]);

  return (
    <AppShell title="Digital Library" action={action}>
      {loading && !summary ? <p className="text-sm text-slate-600">Loading summary...</p> : null}
      {error ? (
        <Card className="mb-4 border-red-100 bg-red-50">
          <p className="text-sm font-semibold text-red-700">Could not load summary</p>
          <p className="mt-1 text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={fetchSummary}
            className="mt-3 min-h-[44px] rounded-xl border border-red-200 bg-white px-4 text-sm font-semibold text-red-700"
          >
            Retry
          </button>
        </Card>
      ) : null}

      {summary ? (
        <div className="space-y-4">
          <section className="grid grid-cols-2 gap-3">
            <SummaryCard label="Total Students" value={summary.totals.totalStudents} />
            <SummaryCard
              label="Seats"
              value={`${summary.totals.occupiedSeats}/${summary.totals.totalSeats}`}
              sub={`${summary.totals.availableSeats} available`}
            />
            <SummaryCard label="Collected" value={formatCurrency(summary.totals.totalCollected)} />
            <SummaryCard label="Pending" value={formatCurrency(summary.totals.totalPending)} />
          </section>

          <Card>
            <p className="text-xs uppercase tracking-wide text-slate-500">Timing Breakdown</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm">
              <div className="rounded-xl bg-brand-50 p-2">
                <p className="font-semibold">Fulltime</p>
                <p>{timingMap.fulltime}</p>
              </div>
              <div className="rounded-xl bg-brand-100/70 p-2">
                <p className="font-semibold">Morning</p>
                <p>{timingMap.morning}</p>
              </div>
              <div className="rounded-xl bg-accent-100/70 p-2">
                <p className="font-semibold">Noon</p>
                <p>{timingMap.noon}</p>
              </div>
              <div className="rounded-xl bg-slate-100 p-2">
                <p className="font-semibold">Night</p>
                <p>{timingMap.night}</p>
              </div>
            </div>
          </Card>

          <Card>
            <p className="text-xs uppercase tracking-wide text-slate-500">Due Status Breakdown</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
              <div className="rounded-xl bg-brand-50 p-2">
                <p className="font-semibold">{DUE_STATUS_LABELS.green}</p>
                <p>{dueMap.green}</p>
              </div>
              <div className="rounded-xl bg-accent-100 p-2">
                <p className="font-semibold">{DUE_STATUS_LABELS.warn}</p>
                <p>{dueMap.warn}</p>
              </div>
              <div className="rounded-xl bg-red-50 p-2">
                <p className="font-semibold">{DUE_STATUS_LABELS.red}</p>
                <p>{dueMap.red}</p>
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </AppShell>
  );
}
