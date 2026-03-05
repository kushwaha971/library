import { FormEvent, useEffect, useMemo, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { BottomSheet } from '@/components/common/BottomSheet';
import { SeatGrid } from '@/components/seats/SeatGrid';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { assignSeat, fetchSeats, moveSeat, vacateSeat } from '@/store/slices/seatsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { Seat, Student } from '@/types/domain';
import { studentsApi } from '@/services/students.api';
import { seatsApi } from '@/services/seats.api';

export default function SeatsPage() {
  const dispatch = useAppDispatch();
  const { items, loading, mutating, error } = useAppSelector((state) => state.seats);

  const [students, setStudents] = useState<Student[]>([]);
  const [selectedSeat, setSelectedSeat] = useState<Seat | null>(null);
  const [sheetMode, setSheetMode] = useState<'assign' | 'move' | 'create' | null>(null);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [targetSeatId, setTargetSeatId] = useState('');
  const [newSeatNumber, setNewSeatNumber] = useState('');

  useEffect(() => {
    dispatch(fetchSeats());
    studentsApi
      .list({ page: 1, limit: 200 })
      .then((response) => setStudents(response.items))
      .catch(() => setStudents([]));
  }, [dispatch]);

  const unassignedStudents = useMemo(() => students.filter((student) => !student.seat), [students]);

  const availableSeats = useMemo(() => items.filter((seat) => seat.status === 'available'), [items]);

  const closeSheet = () => {
    setSelectedSeat(null);
    setSheetMode(null);
    setSelectedStudentId('');
    setTargetSeatId('');
    setNewSeatNumber('');
  };

  const handleAssign = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedSeat || !selectedStudentId) return;

    const result = await dispatch(assignSeat({ seatId: selectedSeat.id, studentId: Number(selectedStudentId) }));
    if (assignSeat.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Seat assigned', tone: 'success' }));
      closeSheet();
    } else {
      dispatch(addToast({ title: 'Failed to assign seat', message: result.payload as string, tone: 'error' }));
    }
  };

  const handleMove = async (event: FormEvent) => {
    event.preventDefault();
    if (!selectedSeat || !targetSeatId) return;

    const result = await dispatch(moveSeat({ sourceSeatId: selectedSeat.id, targetSeatId: Number(targetSeatId) }));
    if (moveSeat.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Seat moved', tone: 'success' }));
      closeSheet();
    } else {
      dispatch(addToast({ title: 'Failed to move seat', message: result.payload as string, tone: 'error' }));
    }
  };

  const handleVacate = async (seat: Seat) => {
    if (!window.confirm(`Vacate seat #${seat.seatNumber}?`)) {
      return;
    }

    const result = await dispatch(vacateSeat(seat.id));
    if (vacateSeat.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Seat vacated', tone: 'success' }));
    } else {
      dispatch(addToast({ title: 'Failed to vacate seat', message: result.payload as string, tone: 'error' }));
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
      dispatch(addToast({ title: `Seat #${seatNumber} created`, tone: 'success' }));
      closeSheet();
    } catch (error) {
      dispatch(addToast({ title: 'Failed to create seat', message: (error as Error).message, tone: 'error' }));
    }
  };

  const action = (
    <button
      type="button"
      onClick={() => setSheetMode('create')}
      className="min-h-[44px] rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white"
    >
      Add Seat
    </button>
  );

  return (
    <AppShell title="Seats" action={action}>
      {loading ? <p className="mb-3 text-sm text-slate-500">Loading seats...</p> : null}
      {error ? <p className="mb-3 text-sm text-red-600">{error}</p> : null}

      <SeatGrid
        seats={items}
        onAssign={(seat) => {
          setSelectedSeat(seat);
          setSheetMode('assign');
        }}
        onMove={(seat) => {
          setSelectedSeat(seat);
          setSheetMode('move');
        }}
        onVacate={handleVacate}
      />

      <BottomSheet open={sheetMode === 'assign'} title={`Assign Seat #${selectedSeat?.seatNumber ?? ''}`} onClose={closeSheet}>
        <form className="space-y-3" onSubmit={handleAssign}>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Student</label>
          <select
            value={selectedStudentId}
            onChange={(event) => setSelectedStudentId(event.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          >
            <option value="">Select student</option>
            {unassignedStudents.map((student) => (
              <option key={student.id} value={student.id}>
                {student.name} ({student.timing})
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={!selectedStudentId || mutating}
            className="min-h-[46px] w-full rounded-xl bg-brand-500 text-sm font-semibold text-white disabled:opacity-60"
          >
            {mutating ? 'Assigning...' : 'Assign'}
          </button>
        </form>
      </BottomSheet>

      <BottomSheet open={sheetMode === 'move'} title={`Move from Seat #${selectedSeat?.seatNumber ?? ''}`} onClose={closeSheet}>
        <form className="space-y-3" onSubmit={handleMove}>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Target Seat</label>
          <select
            value={targetSeatId}
            onChange={(event) => setTargetSeatId(event.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          >
            <option value="">Select seat</option>
            {availableSeats.map((seat) => (
              <option key={seat.id} value={seat.id}>
                Seat #{seat.seatNumber}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={!targetSeatId || mutating}
            className="min-h-[46px] w-full rounded-xl bg-brand-500 text-sm font-semibold text-white disabled:opacity-60"
          >
            {mutating ? 'Moving...' : 'Move'}
          </button>
        </form>
      </BottomSheet>

      <BottomSheet open={sheetMode === 'create'} title="Create Seat" onClose={closeSheet}>
        <form className="space-y-3" onSubmit={handleCreateSeat}>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Seat Number</label>
          <input
            type="number"
            min="1"
            value={newSeatNumber}
            onChange={(event) => setNewSeatNumber(event.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
            placeholder="e.g. 61"
          />

          <button
            type="submit"
            disabled={!newSeatNumber}
            className="min-h-[46px] w-full rounded-xl bg-brand-500 text-sm font-semibold text-white disabled:opacity-60"
          >
            Create
          </button>
        </form>
      </BottomSheet>
    </AppShell>
  );
}
