import { FormEvent, useMemo, useState } from 'react';
import { z } from 'zod';
import { Seat } from '@/types/domain';
import { todayIso } from '@/services/format';

const schema = z.object({
  name: z.string().trim().min(2),
  phone: z.string().trim().optional(),
  timing: z.enum(['fulltime', 'morning', 'noon', 'night']),
  seatId: z.number().optional(),
  feesTotal: z.number().positive(),
  paidAmount: z.number().min(0),
  feesFromDate: z.string().min(1),
  feesToDate: z.string().min(1),
  dueDate: z.string().optional()
});

interface StudentFormProps {
  seats: Seat[];
  onSubmit: (payload: {
    name: string;
    phone?: string;
    timing: 'fulltime' | 'morning' | 'noon' | 'night';
    seatId?: number;
    feesTotal: number;
    paidAmount: number;
    feesFromDate: string;
    feesToDate: string;
    dueDate?: string;
  }) => Promise<void>;
  submitting?: boolean;
}

export const StudentForm = ({ seats, onSubmit, submitting }: StudentFormProps) => {
  const today = todayIso();
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    timing: 'fulltime' as const,
    seatId: '',
    feesTotal: '',
    paidAmount: '0',
    feesFromDate: today,
    feesToDate: today,
    dueDate: ''
  });

  const availableSeats = useMemo(() => seats.filter((seat) => seat.status === 'available'), [seats]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsed = schema.safeParse({
      name: form.name,
      phone: form.phone || undefined,
      timing: form.timing,
      seatId: form.seatId ? Number(form.seatId) : undefined,
      feesTotal: Number(form.feesTotal),
      paidAmount: Number(form.paidAmount),
      feesFromDate: form.feesFromDate,
      feesToDate: form.feesToDate,
      dueDate: form.dueDate || undefined
    });

    if (!parsed.success) {
      setError(parsed.error.errors[0]?.message ?? 'Invalid form values');
      return;
    }

    await onSubmit(parsed.data);
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Name</label>
        <input
          value={form.name}
          onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          placeholder="Student full name"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Phone (optional)</label>
        <input
          value={form.phone}
          onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          placeholder="Phone number"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Timing</label>
        <select
          value={form.timing}
          onChange={(event) => setForm((prev) => ({ ...prev, timing: event.target.value as any }))}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
        >
          <option value="fulltime">Fulltime</option>
          <option value="morning">Morning</option>
          <option value="noon">Noon</option>
          <option value="night">Night</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Seat (optional)</label>
        <select
          value={form.seatId}
          onChange={(event) => setForm((prev) => ({ ...prev, seatId: event.target.value }))}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
        >
          <option value="">No seat</option>
          {availableSeats.map((seat) => (
            <option key={seat.id} value={seat.id}>
              Seat #{seat.seatNumber}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Fees Total</label>
          <input
            type="number"
            min="0"
            value={form.feesTotal}
            onChange={(event) => setForm((prev) => ({ ...prev, feesTotal: event.target.value }))}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Initial Paid</label>
          <input
            type="number"
            min="0"
            value={form.paidAmount}
            onChange={(event) => setForm((prev) => ({ ...prev, paidAmount: event.target.value }))}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Fees From</label>
          <input
            type="date"
            value={form.feesFromDate}
            onChange={(event) => setForm((prev) => ({ ...prev, feesFromDate: event.target.value }))}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Fees To</label>
          <input
            type="date"
            value={form.feesToDate}
            onChange={(event) => setForm((prev) => ({ ...prev, feesToDate: event.target.value }))}
            className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Due Date (optional)</label>
        <input
          type="date"
          value={form.dueDate}
          onChange={(event) => setForm((prev) => ({ ...prev, dueDate: event.target.value }))}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
        />
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="min-h-[46px] w-full rounded-xl bg-brand-500 text-sm font-semibold text-white disabled:opacity-60"
      >
        {submitting ? 'Saving...' : 'Create Student'}
      </button>
    </form>
  );
};
