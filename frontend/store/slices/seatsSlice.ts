import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { seatsApi } from '@/services/seats.api';
import { Seat } from '@/types/domain';

interface SeatsState {
  items: Seat[];
  loading: boolean;
  mutating: boolean;
  error: string | null;
}

const initialState: SeatsState = {
  items: [],
  loading: false,
  mutating: false,
  error: null
};

export const fetchSeats = createAsyncThunk<Seat[], void, { rejectValue: string }>('seats/fetchSeats', async (_, thunkApi) => {
  try {
    return await seatsApi.list();
  } catch (error) {
    return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch seats');
  }
});

export const assignSeat = createAsyncThunk<Seat[], { seatId: number; studentId: number }, { rejectValue: string }>(
  'seats/assignSeat',
  async ({ seatId, studentId }, thunkApi) => {
    try {
      await seatsApi.assign(seatId, studentId);
      return await seatsApi.list();
    } catch (error) {
      return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to assign seat');
    }
  }
);

export const moveSeat = createAsyncThunk<
  Seat[],
  { sourceSeatId: number; targetSeatId: number; studentId?: number },
  { rejectValue: string }
>(
  'seats/moveSeat',
  async ({ sourceSeatId, targetSeatId, studentId }, thunkApi) => {
    try {
      await seatsApi.move(sourceSeatId, targetSeatId, studentId);
      return await seatsApi.list();
    } catch (error) {
      return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to move seat');
    }
  }
);

export const vacateSeat = createAsyncThunk<Seat[], { seatId: number; studentId?: number }, { rejectValue: string }>(
  'seats/vacateSeat',
  async ({ seatId, studentId }, thunkApi) => {
    try {
      await seatsApi.vacate(seatId, studentId);
      return await seatsApi.list();
    } catch (error) {
      return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to vacate seat');
    }
  }
);

const seatsSlice = createSlice({
  name: 'seats',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSeats.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSeats.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchSeats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch seats';
      })
      .addCase(assignSeat.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(assignSeat.fulfilled, (state, action) => {
        state.mutating = false;
        state.items = action.payload;
      })
      .addCase(assignSeat.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload ?? 'Failed to assign seat';
      })
      .addCase(moveSeat.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(moveSeat.fulfilled, (state, action) => {
        state.mutating = false;
        state.items = action.payload;
      })
      .addCase(moveSeat.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload ?? 'Failed to move seat';
      })
      .addCase(vacateSeat.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(vacateSeat.fulfilled, (state, action) => {
        state.mutating = false;
        state.items = action.payload;
      })
      .addCase(vacateSeat.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload ?? 'Failed to vacate seat';
      });
  }
});

export default seatsSlice.reducer;
