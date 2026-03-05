import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { paymentsApi } from '@/services/payments.api';
import { Payment } from '@/types/domain';

interface PaymentsState {
  byStudent: Record<number, Payment[]>;
  loading: boolean;
  creating: boolean;
  error: string | null;
}

const initialState: PaymentsState = {
  byStudent: {},
  loading: false,
  creating: false,
  error: null
};

export const fetchPaymentsByStudent = createAsyncThunk<
  { studentId: number; payments: Payment[] },
  number,
  { rejectValue: string }
>('payments/fetchByStudent', async (studentId, thunkApi) => {
  try {
    const payments = await paymentsApi.listByStudent(studentId);
    return { studentId, payments };
  } catch (error) {
    return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch payments');
  }
});

export const createPayment = createAsyncThunk<
  { studentId: number; payments: Payment[] },
  { studentId: number; amount: number; paidAt: string },
  { rejectValue: string }
>('payments/createPayment', async (payload, thunkApi) => {
  try {
    await paymentsApi.create(payload.studentId, payload.amount, payload.paidAt);
    const payments = await paymentsApi.listByStudent(payload.studentId);
    return { studentId: payload.studentId, payments };
  } catch (error) {
    return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to create payment');
  }
});

const paymentsSlice = createSlice({
  name: 'payments',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPaymentsByStudent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPaymentsByStudent.fulfilled, (state, action) => {
        state.loading = false;
        state.byStudent[action.payload.studentId] = action.payload.payments;
      })
      .addCase(fetchPaymentsByStudent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch payments';
      })
      .addCase(createPayment.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.creating = false;
        state.byStudent[action.payload.studentId] = action.payload.payments;
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload ?? 'Failed to create payment';
      });
  }
});

export default paymentsSlice.reducer;
