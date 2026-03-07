import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { AppShell } from '@/components/layout/AppShell';
import { StudentCard } from '@/components/students/StudentCard';
import { BottomSheet } from '@/components/common/BottomSheet';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { StudentForm } from '@/components/students/StudentForm';
import { useAppDispatch, useAppSelector } from '@/hooks/redux';
import { createStudent, deleteStudent, fetchStudents, setFilters } from '@/store/slices/studentsSlice';
import { fetchSeats } from '@/store/slices/seatsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { DUE_STATUS_LABELS, DUE_STATUS_ORDER } from '@/services/dueStatus';
import { useApiErrorToast } from '@/hooks/useApiErrorToast';

export default function StudentsPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const { items, loading, creating, filters, pagination, error } = useAppSelector((state) => state.students);
  const seats = useAppSelector((state) => state.seats.items);

  const [createOpen, setCreateOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const filterRef = useRef<HTMLDivElement | null>(null);

  useApiErrorToast(error, 'Student request failed');

  useEffect(() => {
    dispatch(fetchSeats());
    dispatch(fetchStudents({ page: 1 }));
  }, [dispatch]);

  useEffect(() => {
    if (!filterOpen) {
      return;
    }

    const handleOutsideClick = (event: MouseEvent) => {
      if (!filterRef.current?.contains(event.target as Node)) {
        setFilterOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [filterOpen]);

  const action = (
    <button
      type="button"
      onClick={() => setCreateOpen(true)}
      className="min-h-[44px] rounded-xl bg-brand-500 px-4 text-sm font-semibold text-white"
    >
      + Student
    </button>
  );

  const handleCreate = async (payload: any) => {
    const result = await dispatch(createStudent(payload));
    if (createStudent.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Student created', tone: 'success' }));
      setCreateOpen(false);
      await dispatch(fetchStudents({ page: 1 }));
      router.push(`/students/${result.payload.id}`);
    } else {
      dispatch(
        addToast({
          title: 'Failed to create student',
          message: (result.payload as string) ?? 'Unknown error',
          tone: 'error'
        })
      );
    }
  };

  const handleDelete = async () => {
    if (!deletingId) {
      return;
    }

    setDeleteLoading(true);
    const result = await dispatch(deleteStudent(deletingId));
    setDeleteLoading(false);

    if (deleteStudent.fulfilled.match(result)) {
      dispatch(addToast({ title: 'Student deleted', tone: 'success' }));
      setDeletingId(null);
      dispatch(fetchStudents({ page: 1 }));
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

  return (
    <AppShell title="Students" action={action}>
      <div className="relative mb-3" ref={filterRef}>
        <div className="flex items-center gap-2">
          <input
            value={filters.search ?? ''}
            onChange={(event) => {
              dispatch(setFilters({ search: event.target.value || undefined }));
            }}
            onBlur={() => dispatch(fetchStudents({ page: 1 }))}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                dispatch(fetchStudents({ page: 1 }));
              }
            }}
            placeholder="Search student by name"
            className="min-h-[44px] w-full rounded-full border border-slate-200 bg-white px-4 text-sm"
          />

          <button
            type="button"
            aria-label="Open filters"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700"
            onClick={() => setFilterOpen((prev) => !prev)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M7 12h10M10 18h4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {filterOpen ? (
          <div className="absolute right-0 z-20 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Due Status</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DUE_STATUS_ORDER.map((status) => {
                const active = filters.dueStatus.includes(status);
                return (
                  <button
                    key={status}
                    type="button"
                    className={`min-h-[36px] rounded-full px-3 text-sm font-medium ${
                      active
                        ? 'border border-brand-200 bg-brand-50 text-brand-700'
                        : 'border border-slate-200 bg-white text-slate-600'
                    }`}
                    onClick={() => {
                      const dueStatus = active
                        ? filters.dueStatus.filter((item) => item !== status)
                        : [...filters.dueStatus, status];
                      dispatch(setFilters({ dueStatus }));
                      dispatch(fetchStudents({ page: 1 }));
                    }}
                  >
                    {DUE_STATUS_LABELS[status]}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <button
                type="button"
                className="min-h-[38px] rounded-full px-3 text-sm font-semibold text-slate-600"
                onClick={() => {
                  dispatch(setFilters({ dueStatus: [] }));
                  dispatch(fetchStudents({ page: 1 }));
                }}
              >
                Clear
              </button>
              <button
                type="button"
                className="min-h-[38px] rounded-full bg-brand-500 px-4 text-sm font-semibold text-white"
                onClick={() => setFilterOpen(false)}
              >
                Done
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {loading && items.length === 0 ? <p className="text-sm text-slate-500">Loading students...</p> : null}
      <div className="space-y-3">
        {items.map((student) => (
          <StudentCard
            key={student.id}
            student={student}
            onClick={() => router.push(`/students/${student.id}`)}
            onEdit={() => router.push(`/students/${student.id}`)}
            onDelete={() => setDeletingId(student.id)}
          />
        ))}
      </div>

      {pagination.page < pagination.totalPages ? (
        <button
          type="button"
          className="mt-4 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          onClick={() => dispatch(fetchStudents({ page: pagination.page + 1, append: true }))}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Load More'}
        </button>
      ) : null}

      <BottomSheet open={createOpen} title="Onboard Student" onClose={() => setCreateOpen(false)}>
        <StudentForm seats={seats} onSubmit={handleCreate} submitting={creating} />
      </BottomSheet>

      <ConfirmDialog
        open={Boolean(deletingId)}
        title="Delete Student"
        description="Delete this student and remove the current seat allocation. This action cannot be undone."
        confirmText="Delete"
        tone="danger"
        loading={deleteLoading}
        onCancel={() => {
          if (!deleteLoading) {
            setDeletingId(null);
          }
        }}
        onConfirm={handleDelete}
      />
    </AppShell>
  );
}
