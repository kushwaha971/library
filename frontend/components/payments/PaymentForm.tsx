import { FormEvent, useState } from 'react';
import { z } from 'zod';
import { todayIso } from '@/services/format';

const schema = z.object({
  amount: z.number().positive(),
  paidAt: z.string().min(1)
});

interface PaymentFormProps {
  onSubmit: (payload: { amount: number; paidAt: string }) => Promise<void>;
  submitting?: boolean;
}

export const PaymentForm = ({ onSubmit, submitting }: PaymentFormProps) => {
  const [amount, setAmount] = useState('');
  const [paidAt, setPaidAt] = useState(todayIso());
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    const parsed = schema.safeParse({
      amount: Number(amount),
      paidAt
    });

    if (!parsed.success) {
      setError(parsed.error.errors[0]?.message ?? 'Invalid payment input');
      return;
    }

    await onSubmit(parsed.data);
    setAmount('');
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Amount</label>
        <input
          type="number"
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
          min="1"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">Date</label>
        <input
          type="date"
          value={paidAt}
          onChange={(event) => setPaidAt(event.target.value)}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 px-3"
        />
      </div>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="min-h-[46px] w-full rounded-xl bg-brand-500 text-sm font-semibold text-white disabled:opacity-60"
      >
        {submitting ? 'Saving...' : 'Add Payment'}
      </button>
    </form>
  );
};
