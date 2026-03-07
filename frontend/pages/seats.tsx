import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { BottomSheet } from '@/components/common/BottomSheet';
import { SeatGrid } from '@/components/seats/SeatGrid';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { assignSeat, fetchSeats, moveSeat, vacateSeat } from '@/store/slices/seatsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { Seat, SeatOccupant, Student } from '@/types/domain';
import { studentsApi } from '@/services/students.api';
import { seatsApi } from '@/services/seats.api';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useApiErrorToast } from '@/hooks/useApiErrorToast';

export default function SeatsPage() {
  const dispatch = useAppDispatch();
  const { items, loading, mutating, error } = useAppSelector((state) => state.seats);

  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [selectedOccupant, setSelectedOccupant] = useState<SeatOccupant | null>(null);
  const [sheetMode, setSheetMode] = useState<'assign' | 'move' | 'create' | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [targetSeatId, setTargetSeatId] = useState('');
  const [newSeatNumber, setNewSeatNumber] = useState('');
  const [confirmState, setConfirmState] = useState<{ seat: Seat; occupant: SeatOccupant } | null>(null);
  const [confirmLoading, setConfirmLoading] = useState(false);

  useApiErrorToast(error, 'Seat request failed');

  const loadStudents = async () => {
    try {
      const response = await studentsApi.list({ page: 1, limit: 100 });
      setStudents(response.items);
    } catch {
      setStudents([]);
    }
  };

  useEffect(() => {
    dispatch(fetchSeats());
    loadStudents();
  }, [dispatch]);

  const eligibleStudents = useMemo(() => {
    if (!selectedSeat) {
      return [];
    }

    return students.filter((student) => !student.seat && selectedSeat.availability[student.timing]);
  }, [selectedSeat, students]);

  const availableTargets = useMemo(() => {
    if (!selectedOccupant) {
      return [];
    }

    return items.filter(
      (seat) => seat.id !== selectedSeat?.id && seat.availability[selectedOccupant.timing]
    );
  }, [items, selectedOccupant, selectedSeat?.id]);

  const closeSheet = () => {
    setSelectedSeat(null);
    setSelectedOccupant(null);
    setSheetMode(null);
    setSelectedStudentId('');
    setTargetSeatId('');
    setNewSeatNumber('');
  };

  const handleAssign = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedSeat || !selectedStudentId) {
      return;
    }

    const result = await dispatch(assignSeat({ seatId: selectedSeat.id, studentId: Number(selectedStudentId) }));
    if (assignSeat.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Seat booked', tone: 'success' }));
      await loadStudents();
      closeSheet();
    } else {
      dispatch(addToast({ title: 'Failed to book seat', message: result.payload as string, tone: 'error' }));
    }
  };

  const handleMove = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedSeat || !selectedOccupant || !targetSeatId) {
      return;
    }

    const result = await dispatch(
      moveSeat({
        sourceSeatId: selectedSeat.id,
        targetSeatId: Number(targetSeatId),
        studentId: selectedOccupant.id
      })
    );

    if (moveSeat.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Booking moved', tone: 'success' }));
      await loadStudents();
      closeSheet();
    } else {
      dispatch(addToast({ title: 'Failed to move booking', message: result.payload as string, tone: 'error' }));
    }
  };

  const handleConfirmVacate = async () => {
    if (!confirmState) {
      return;
    }

    setConfirmLoading(true);
    const result = await dispatch(
      vacateSeat({ seatId: confirmState.seat.id, studentId: confirmState.occupant.id })
    );
    setConfirmLoading(false);
    if (vacateSeat.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Booking cancelled', tone: 'success' }));
      await loadStudents();
      setConfirmState(null);
    } else {
      dispatch(addToast({ title: 'Failed to cancel booking', message: result.payload as string, tone: 'error' }));
    }
  };

  const handleCreateSeat = async (event: FormEvent) => {
    event.preventDefault();
    const seatNumber = Number(newSeatNumber);
    if (!seatNumber) {
      return;
    }

    try {
      await seatsApi.create(seatNumber);
      await dispatch(fetchSeats());
      dispatch(addToast({ title: `Seat ${seatNumber} created`, tone: 'success' }));
      closeSheet();
    } catch (error) {
      dispatch(addToast({ title: 'Failed to create seat', message: (error as Error).message, tone: 'error' }));
    }
  };

  const action = (
    <button
      type="button"
      onClick={() => setSheetMode('create')}
      className="rounded-xl bg-brand-500 px-3 py-2 text-xs font-semibold text-white"
    >
      Add Seat
    </button>
  );

  return (
    <AppShell title="Seat Allocation" action={action}>
      {loading ? <p className="mb-3 text-sm text-slate-500">Loading seats...</p> : null}

      <SeatGrid
        seats={items}
        onAssign={(seat) => {
          setSelectedSeat(seat);
          setSheetMode('assign');
        }}
        onMove={(seat, occupant) => {
          setSelectedSeat(seat);
          setSelectedOccupant(occupant);
          setSheetMode('move');
        }}
        onVacate={(seat, occupant) => setConfirmState({ seat, occupant })}
      />

      <BottomSheet open={sheetMode === 'assign'} title={`Book Seat ${selectedSeat?.seatNumber ?? ''}`} onClose={closeSheet}>
        <form className="space-y-3" onSubmit={handleAssign}>
          <div className="rounded-xl bg-slate-50 p-2.5 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
            {selectedSeat ? (
              <span>Available for {Object.entries(selectedSeat.availability).filter(([, value]) => value).map(([key]) => key).join(', ') || 'none'}</span>
            ) : null}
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
                {student.name} ({student.timing})
              </option>
            ))}
          </select>

          {eligibleStudents.length === 0 ? (
            <p className="text-sm text-slate-500">No unassigned students match the open shifts on this seat.</p>
          ) : null}

          <button
            type="submit"
            disabled={!selectedStudentId || mutating}
            className="w-full rounded-xl bg-brand-500 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {mutating ? 'Booking...' : 'Confirm Booking'}
          </button>
        </form>
      </BottomSheet>

      <BottomSheet
        open={sheetMode === 'move'}
        title={`Move ${selectedOccupant?.name ?? 'Booking'}`}
        onClose={closeSheet}
      >
        <form className="space-y-3" onSubmit={handleMove}>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Target Seat</label>
          <select
            value={targetSeatId}
            onChange={(event) => setTargetSeatId(event.target.value)}
            className="min-h-[38px] w-full rounded-xl border border-slate-200 px-3 text-sm"
          >
            <option value="">Select seat</option>
            {availableTargets.map((seat) => (
              <option key={seat.id} value={seat.id}>
                Seat {seat.seatNumber}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={!targetSeatId || mutating}
            className="w-full rounded-xl bg-brand-500 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {mutating ? 'Moving...' : 'Move Booking'}
          </button>
        </form>
      </BottomSheet>

      <BottomSheet open={sheetMode === 'create'} title="Create Seat" onClose={closeSheet}>
        <form className="space-y-3" onSubmit={handleCreateSeat}>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500">Seat Number</label>
          <input
            type="number"
            min="1"
            value={newSeatNumber}
            onChange={(event) => setNewSeatNumber(event.target.value)}
            className="min-h-[38px] w-full rounded-xl border border-slate-200 px-3 text-sm"
            placeholder="e.g. 61"
          />

          <button
            type="submit"
            disabled={!newSeatNumber}
            className="w-full rounded-xl bg-brand-500 px-3 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            Create
          </button>
        </form>
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title="Cancel Booking"
        description={
          confirmState
            ? `Remove ${confirmState.occupant.name} from seat ${confirmState.seat.seatNumber}?`
            : ''
        }
        confirmText="Cancel Booking"
        tone="danger"
        loading={confirmLoading}
        onCancel={() => {
          if (!confirmLoading) {
            setConfirmState(null);
          }
        }}
        onConfirm={handleConfirmVacate}
      />
    </AppShell>
  );
}
