import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { studentsApi, CreateStudentPayload, UpdateStudentPayload } from '@/services/students.api';
import { PaginationMeta, Student, StudentDetail } from '@/types/domain';
import { RootState } from '@/store';

export interface StudentsFilterState {
  timing: string[];
  dueStatus: string[];
  seatStatus?: 'available' | 'occupied';
  unpaidOnly: boolean;
  dueDateFrom?: string;
  dueDateTo?: string;
  search?: string;
}

interface StudentsState {
  items: Student[];
  detail: StudentDetail | null;
  loading: boolean;
  detailLoading: boolean;
  creating: boolean;
  error: string | null;
  filters: StudentsFilterState;
  pagination: PaginationMeta;
}

const initialState: StudentsState = {
  items: [],
  detail: null,
  loading: false,
  detailLoading: false,
  creating: false,
  error: null,
  filters: {
    timing: [],
    dueStatus: [],
    unpaidOnly: false
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  }
};

export const fetchStudents = createAsyncThunk<
  { items: Student[]; meta: PaginationMeta; append: boolean },
  { page?: number; append?: boolean } | undefined,
  { state: RootState; rejectValue: string }
>('students/fetchStudents', async (params, { getState, rejectWithValue }) => {
  try {
    const state = getState().students;
    const page = params?.page ?? state.pagination.page;
    const append = params?.append ?? false;

    const response = await studentsApi.list({
      page,
      limit: state.pagination.limit,
      timing: state.filters.timing.length ? state.filters.timing.join(',') : undefined,
      dueStatus: state.filters.dueStatus.length ? state.filters.dueStatus.join(',') : undefined,
      seatStatus: state.filters.seatStatus,
      unpaidOnly: state.filters.unpaidOnly,
      dueDateFrom: state.filters.dueDateFrom,
      dueDateTo: state.filters.dueDateTo,
      search: state.filters.search
    });

    return {
      items: response.items,
      meta: response.meta,
      append
    };
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch students');
  }
});

export const fetchStudentDetail = createAsyncThunk<StudentDetail, number, { rejectValue: string }>(
  'students/fetchStudentDetail',
  async (id, { rejectWithValue }) => {
    try {
      return await studentsApi.getById(id);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch student detail');
    }
  }
);

export const createStudent = createAsyncThunk<StudentDetail, CreateStudentPayload, { rejectValue: string }>(
  'students/createStudent',
  async (payload, { rejectWithValue }) => {
    try {
      return await studentsApi.create(payload);
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to create student');
    }
  }
);

export const updateStudent = createAsyncThunk<
  StudentDetail,
  { id: number; payload: UpdateStudentPayload },
  { rejectValue: string }
>('students/updateStudent', async ({ id, payload }, { rejectWithValue }) => {
  try {
    return await studentsApi.update(id, payload);
  } catch (error) {
    return rejectWithValue(error instanceof Error ? error.message : 'Failed to update student');
  }
});

export const deleteStudent = createAsyncThunk<number, number, { rejectValue: string }>(
  'students/deleteStudent',
  async (id, { rejectWithValue }) => {
    try {
      await studentsApi.remove(id);
      return id;
    } catch (error) {
      return rejectWithValue(error instanceof Error ? error.message : 'Failed to delete student');
    }
  }
);

const studentsSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<Partial<StudentsFilterState>>) {
      state.filters = {
        ...state.filters,
        ...action.payload
      };
      state.pagination.page = 1;
    },
    clearFilters(state) {
      state.filters = {
        timing: [],
        dueStatus: [],
        unpaidOnly: false
      };
      state.pagination.page = 1;
    },
    setPage(state, action: PayloadAction<number>) {
      state.pagination.page = action.payload;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.append ? [...state.items, ...action.payload.items] : action.payload.items;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch students';
      })
      .addCase(fetchStudentDetail.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchStudentDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.detail = action.payload;
      })
      .addCase(fetchStudentDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.payload ?? 'Failed to fetch student detail';
      })
      .addCase(createStudent.pending, (state) => {
        state.creating = true;
        state.error = null;
      })
      .addCase(createStudent.fulfilled, (state, action) => {
        state.creating = false;
        state.detail = action.payload;
      })
      .addCase(createStudent.rejected, (state, action) => {
        state.creating = false;
        state.error = action.payload ?? 'Failed to create student';
      })
      .addCase(updateStudent.fulfilled, (state, action) => {
        state.detail = action.payload;
        const idx = state.items.findIndex((student) => student.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      })
      .addCase(deleteStudent.fulfilled, (state, action) => {
        state.items = state.items.filter((student) => student.id !== action.payload);
        if (state.detail?.id === action.payload) {
          state.detail = null;
        }
      });
  }
});

export const { setFilters, clearFilters, setPage } = studentsSlice.actions;
export default studentsSlice.reducer;
