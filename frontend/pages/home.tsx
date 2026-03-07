import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SummaryCard } from '@/components/home/SummaryCard';
import { Card } from '@/components/common/Card';
import { BottomSheet } from '@/components/common/BottomSheet';
import { SeatGrid } from '@/components/seats/SeatGrid';
import { reportsApi } from '@/services/reports.api';
import { ReportSummary, Seat, Student, Timing } from '@/types/domain';
import { formatCurrency } from '@/services/format';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { assignSeat, fetchSeats } from '@/store/slices/seatsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { studentsApi } from '@/services/students.api';
import { useApiErrorToast } from '@/hooks/useApiErrorToast';

const SHIFT_OPTIONS: Array<{ value: Timing; label: string }> = [
  { value: 'morning', label: 'Morning' },
  { value: 'noon', label: 'Noon' },
  { value: 'fulltime', label: 'Full Time' }
];

export default function HomePage() {
  const dispatch = useAppDispatch();
  const { items, loading: seatsLoading, error: seatsError } = useAppSelector((state) => state.seats);

  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [selectedShift, setSelectedShift] = useState<Timing | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');

  useApiErrorToast(seatsError, 'Failed to load seats');

  const loadStudents = async () => {
    const response = await studentsApi.list({ page: 1, limit: 100 });
    setStudents(response.items);
  };

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [summaryData] = await Promise.all([reportsApi.summary(), dispatch(fetchSeats()).unwrap(), loadStudents()]);
      setSummary(summaryData);
    } catch (err) {
      dispatch(
        addToast({
          title: 'Failed to load seat dashboard',
          message: err instanceof Error ? err.message : 'Unknown error',
          tone: 'error'
        })
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const action = (
    <button
      type="button"
      onClick={loadDashboard}
      className="rounded-xl bg-brand-500 px-3 py-2 text-xs font-semibold text-white"
    >
      Refresh
    </button>
  );

  const filteredSeats = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((seat) => {
      if (!query) {
        return true;
      }

      return (
        String(seat.seatNumber).includes(query) ||
        seat.occupants.some((occupant) => occupant.name.toLowerCase().includes(query))
      );
    });
  }, [items, search]);

  const availableSeatNumbersByShift = useMemo(() => {
    return SHIFT_OPTIONS.reduce<Record<Timing, number[]>>(
      (accumulator, option) => {
        accumulator[option.value] = filteredSeats
          .filter((seat) => seat.availability[option.value])
          .map((seat) => seat.seatNumber);
        return accumulator;
      },
      {
        morning: [],
        noon: [],
        fulltime: []
      }
    );
  }, [filteredSeats]);

  const eligibleStudents = useMemo(() => {
    if (!selectedSeat || !selectedShift) {
      return [];
    }

    return students.filter((student) => !student.seat && student.timing === selectedShift && selectedSeat.availability[selectedShift]);
  }, [selectedSeat, selectedShift, students]);

  const seatStatusMap = useMemo(() => {
    const map = {
      available: 0,
      partial: 0,
      full: 0
    };

    summary?.breakdown.seatStatus.forEach((item) => {
      map[item.status] = item.count;
    });

    return map;
  }, [summary]);

  const handleBookSeat = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedSeat || !selectedStudentId) {
      return;
    }

    const result = await dispatch(assignSeat({ seatId: selectedSeat.id, studentId: Number(selectedStudentId) }));
    if (assignSeat.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Seat booked', tone: 'success' }));
      setSelectedSeat(null);
      setSelectedStudentId('');
      await loadDashboard();
    } else {
      dispatch(addToast({ title: 'Failed to book seat', message: result.payload as string, tone: 'error' }));
    }
  };

  return (
    <AppShell title="Seat Allocation" action={action}>

      <div className="mb-3 grid grid-cols-2 gap-2">
        <SummaryCard label="Total Seats" value={summary?.totals.totalSeats ?? 0} />
        <SummaryCard label="Morning Open" value={availableSeatNumbersByShift.morning.length} />
        <SummaryCard label="Noon Open" value={availableSeatNumbersByShift.noon.length} />
        <SummaryCard label="Full Time Open" value={availableSeatNumbersByShift.fulltime.length} />
      </div>

      <Card className="mb-3 border-slate-200 bg-white p-3">
        <div className="grid gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Search Seats</label>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Seat number or student name"
              className="min-h-[38px] w-full rounded-xl border border-slate-200 px-3 text-sm"
            />
          </div>
        </div>

        <div className="mt-3 grid gap-2">
          <div className="rounded-xl bg-brand-50 p-3 dark:bg-brand-500/10">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-700 dark:text-brand-100">Available Seats</p>
            <div className="mt-2 space-y-2">
              {SHIFT_OPTIONS.map((option) => (
                <div key={option.value} className="rounded-lg bg-white/85 px-2.5 py-2 dark:bg-slate-900/80">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">{option.label}</span>
                    <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-100">
                      {availableSeatNumbersByShift[option.value].length}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {availableSeatNumbersByShift[option.value].length > 0
                      ? availableSeatNumbersByShift[option.value].join(', ')
                      : 'No open seats'}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-900/70">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Collections</p>
            <p className="mt-1 text-xs text-slate-800 dark:text-slate-200">
              Collected {formatCurrency(summary?.totals.totalCollected ?? 0)} • Pending {formatCurrency(summary?.totals.totalPending ?? 0)}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Partial seats {seatStatusMap.partial} • Full seats {seatStatusMap.full}
            </p>
          </div>
        </div>
      </Card>

      {loading || seatsLoading ? <p className="mb-3 text-sm text-slate-500">Loading seat dashboard...</p> : null}
      <SeatGrid
        seats={filteredSeats}
        onAssignShift={(seat, shift) => {
          setSelectedSeat(seat);
          setSelectedShift(shift);
          setSelectedStudentId('');
        }}
      />

      <BottomSheet
        open={Boolean(selectedSeat && selectedShift)}
        title={`Book ${SHIFT_OPTIONS.find((item) => item.value === selectedShift)?.label ?? ''} on Seat ${selectedSeat?.seatNumber ?? ''}`}
        onClose={() => {
          setSelectedSeat(null);
          setSelectedShift(null);
          setSelectedStudentId('');
        }}
      >
        <form className="space-y-3" onSubmit={handleBookSeat}>
          <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            Seat {selectedSeat?.seatNumber} is open for {SHIFT_OPTIONS.find((item) => item.value === selectedShift)?.label}.
          </div>

          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Student</label>
          <select
            value={selectedStudentId}
            onChange={(event) => setSelectedStudentId(event.target.value)}
            className="min-h-[38px] w-full rounded-xl border border-slate-200 px-3 text-sm"
          >
            <option value="">Select student</option>
            {eligibleStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name}
              </option>
            ))}
          </select>

          {eligibleStudents.length === 0 ? (
            <p className="text-sm text-slate-500">No unassigned students are available for this shift.</p>
          ) : null}

          <button
            type="submit"
            disabled={!selectedStudentId}
            className="w-full rounded-xl bg-brand-500 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            Confirm Booking
          </button>
        </form>
      </BottomSheet>
    </AppShell>
  );
}
