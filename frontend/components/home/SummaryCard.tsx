import { Card } from '@/components/common/Card';

interface SummaryCardProps {
  label: string;
  value: string | number;
  sub?: string;
}

export const SummaryCard = ({ label, value, sub }: SummaryCardProps) => {
  return (
    <Card>
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold leading-tight">{value}</p>
      {sub ? <p className="mt-1 text-xs text-slate-500">{sub}</p> : null}
    </Card>
  );
};
