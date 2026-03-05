import { useMemo, useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/common/Card';
import { Badge } from '@/components/common/Badge';
import { BottomSheet } from '@/components/common/BottomSheet';
import { PaymentList } from '@/components/payments/PaymentList';
import { PaymentForm } from '@/components/payments/PaymentForm';
import { StudentEditForm } from '@/components/students/StudentEditForm';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { deleteStudent, fetchStudentDetail, updateStudent } from '@/store/slices/studentsSlice';
import { createPayment, fetchPaymentsByStudent } from '@/store/slices/paymentsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { formatCurrency, formatDate } from '@/services/format';
import { UpdateStudentPayload } from '@/services/students.api';

const dueTone = (status: string): 'green' | 'warn' | 'red' => {
  if (status === 'green') return 'green';
  if (status === 'warn') return 'warn';
  return 'red';
};

export default function StudentDetailPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const studentId = Number(router.query.id);

  const { detail, detailLoading } = useAppSelector((state) => state.students);
  const paymentsByStudent = useAppSelector((state) => state.payments.byStudent[studentId] ?? []);
  const paymentCreating = useAppSelector((state) => state.payments.creating);

  const [paymentOpen, setPaymentOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!studentId || Number.isNaN(studentId)) {
      return;
    }

    dispatch(fetchStudentDetail(studentId));
    dispatch(fetchPaymentsByStudent(studentId));
  }, [dispatch, studentId]);

  const paidTotal = useMemo(() => {
    return paymentsByStudent.reduce((sum, payment) => sum + payment.amount, 0);
  }, [paymentsByStudent]);

  const summaryCards = detail
    ? [
        { label: 'Total', value: formatCurrency(detail.feesTotal) },
        { label: 'Paid', value: formatCurrency(paidTotal) },
        { label: 'Remaining', value: formatCurrency(detail.remainingAmount) },
        { label: 'Due Date', value: formatDate(detail.dueDate) },
        { label: 'Days Left', value: detail.daysLeft },
        { label: 'Status', value: detail.statusLabel }
      ]
    : [];

  const action = (
    <button
      type="button"
      onClick={() => setPaymentOpen(true)}
      className="min-h-[44px] rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white"
    >
      Add Payment
    </button>
  );

  const handlePaymentSubmit = async (payload: { amount: number; paidAt: string }) => {
    if (!studentId || Number.isNaN(studentId)) {
      return;
    }

    const result = await dispatch(createPayment({ studentId, amount: payload.amount, paidAt: payload.paidAt }));
    if (createPayment.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Payment added', tone: 'success' }));
      dispatch(fetchStudentDetail(studentId));
      setPaymentOpen(false);
    } else {
      dispatch(
        addToast({
          title: 'Failed to add payment',
          message: (result.payload as string) ?? 'Unknown error',
          tone: 'error'
        })
      );
    }
  };

  const handleEditSubmit = async (payload: UpdateStudentPayload) => {
    if (!studentId || Number.isNaN(studentId)) {
      return;
    }

    setSavingEdit(true);
    const result = await dispatch(updateStudent({ id: studentId, payload }));
    setSavingEdit(false);

    if (updateStudent.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Student updated', tone: 'success' }));
      setEditOpen(false);
      dispatch(fetchStudentDetail(studentId));
      return;
    }

    dispatch(
      addToast({
        title: 'Failed to update student',
        message: (result.payload as string) ?? 'Unknown error',
        tone: 'error'
      })
    );
  };

  const handleDelete = async () => {
    if (!studentId || Number.isNaN(studentId)) {
      return;
    }

    const confirmed = window.confirm('Delete this student? This cannot be undone.');
    if (!confirmed) {
      return;
    }

    setDeleting(true);
    const result = await dispatch(deleteStudent(studentId));
    setDeleting(false);

    if (deleteStudent.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Student deleted', tone: 'success' }));
      router.push('/students');
      return;
    }

    dispatch(
      addToast({
        title: 'Failed to delete student',
        message: (result.payload as string) ?? 'Unknown error',
        tone: 'error'
      })
    );
  };

  if (!studentId || Number.isNaN(studentId)) {
    return null;
  }

  return (
    <AppShell title={detail?.name ?? 'Student Detail'} action={action}>
      {detailLoading && !detail ? <p className="text-sm text-slate-500">Loading student...</p> : null}

      {detail ? (
        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold">{detail.name}</h2>
                <p className="text-xs uppercase tracking-wide text-slate-500">{detail.timing}</p>
              </div>
              <Badge tone={dueTone(detail.dueStatus)}>{detail.statusLabel}</Badge>
            </div>
            <p className="text-sm text-slate-600">Seat: {detail.seat ? `#${detail.seat.seatNumber}` : 'Not assigned'}</p>
            {detail.phone ? <p className="text-sm text-slate-600">Phone: {detail.phone}</p> : null}
          </Card>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className="min-h-[44px] rounded-xl border border-brand-200 bg-brand-50 text-sm font-semibold text-brand-700"
              onClick={() => setEditOpen(true)}
            >
              Edit Student
            </button>
            <button
              type="button"
              className="min-h-[44px] rounded-xl border border-red-200 bg-red-50 text-sm font-semibold text-red-700 disabled:opacity-60"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Student'}
            </button>
          </div>

          <section className="grid grid-cols-2 gap-3">
            {summaryCards.map((card) => (
              <Card key={card.label}>
                <p className="text-xs uppercase tracking-wide text-slate-500">{card.label}</p>
                <p className="mt-1 text-lg font-semibold">{card.value}</p>
              </Card>
            ))}
          </section>

          <section>
            <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Payment History</h3>
            <PaymentList payments={paymentsByStudent} />
          </section>
        </div>
      ) : null}

      <BottomSheet open={paymentOpen} title="Add Payment" onClose={() => setPaymentOpen(false)}>
        <PaymentForm onSubmit={handlePaymentSubmit} submitting={paymentCreating} />
      </BottomSheet>

      <BottomSheet open={editOpen} title="Edit Student" onClose={() => setEditOpen(false)}>
        {detail ? <StudentEditForm student={detail} onSubmit={handleEditSubmit} submitting={savingEdit} /> : null}
      </BottomSheet>
    </AppShell>
  );
}
