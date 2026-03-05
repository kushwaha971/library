import { Card } from '@/components/common/Card';
import { Payment } from '@/types/domain';
import { formatCurrency, formatDate } from '@/services/format';

interface PaymentListProps {
  payments: Payment[];
}

export const PaymentList = ({ payments }: PaymentListProps) => {
  if (payments.length === 0) {
    return <p className="text-sm text-slate-500">No payments yet.</p>;
  }

  return (
    <div className="space-y-3">
      {payments.map((payment) => (
        <Card key={payment.id}>
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{formatCurrency(payment.amount)}</p>
            <p className="text-xs text-slate-500">{formatDate(payment.paidAt)}</p>
          </div>
        </Card>
      ))}
    </div>
  );
};
