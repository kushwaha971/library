import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Toast {
  id: string;
  title: string;
  message?: string;
  tone?: 'success' | 'warning' | 'error';
}

interface UiState {
  toasts: Toast[];
}

const initialState: UiState = {
  toasts: []
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    addToast(state, action: PayloadAction<Omit<Toast, 'id'> & { id?: string }>) {
      state.toasts.push({
        id: action.payload.id ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        ...action.payload
      });
    },
    removeToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
    clearToasts(state) {
      state.toasts = [];
    }
  }
});

export const { addToast, removeToast, clearToasts } = uiSlice.actions;
export default uiSlice.reducer;
