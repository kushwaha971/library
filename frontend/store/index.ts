import { configureStore } from '@reduxjs/toolkit';
import studentsReducer from './slices/studentsSlice';
import seatsReducer from './slices/seatsSlice';
import paymentsReducer from './slices/paymentsSlice';
import notificationsReducer from './slices/notificationsSlice';
import uiReducer from './slices/uiSlice';

export const store = configureStore({
  reducer: {
    students: studentsReducer,
    seats: seatsReducer,
    payments: paymentsReducer,
    notifications: notificationsReducer,
    ui: uiReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
