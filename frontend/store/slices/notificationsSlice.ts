import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { notificationsApi } from '@/services/notifications.api';
import { NotificationItem, PaginationMeta } from '@/types/domain';

interface NotificationsState {
  items: NotificationItem[];
  latest: NotificationItem | null;
  pagination: PaginationMeta;
  loading: boolean;
  error: string | null;
}

const initialState: NotificationsState = {
  items: [],
  latest: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  },
  loading: false,
  error: null
};

export const fetchNotifications = createAsyncThunk<
  { items: NotificationItem[]; meta: PaginationMeta; append: boolean },
  { page?: number; limit?: number; append?: boolean } | undefined,
  { rejectValue: string }
>('notifications/fetchNotifications', async (payload, thunkApi) => {
  try {
    const page = payload?.page ?? 1;
    const limit = payload?.limit ?? 20;
    const append = payload?.append ?? false;
    const response = await notificationsApi.list(page, limit);

    return {
      ...response,
      append
    };
  } catch (error) {
    return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch notifications');
  }
});

export const fetchLatestNotification = createAsyncThunk<NotificationItem | null, void, { rejectValue: string }>(
  'notifications/fetchLatest',
  async (_, thunkApi) => {
    try {
      return await notificationsApi.latest();
    } catch (error) {
      return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to fetch latest notification');
    }
  }
);

export const markNotificationRead = createAsyncThunk<number, number, { rejectValue: string }>(
  'notifications/markRead',
  async (id, thunkApi) => {
    try {
      await notificationsApi.markRead(id);
      return id;
    } catch (error) {
      return thunkApi.rejectWithValue(error instanceof Error ? error.message : 'Failed to mark notification');
    }
  }
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotifications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotifications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.append ? [...state.items, ...action.payload.items] : action.payload.items;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchNotifications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to fetch notifications';
      })
      .addCase(fetchLatestNotification.fulfilled, (state, action) => {
        state.latest = action.payload;
      })
      .addCase(markNotificationRead.fulfilled, (state, action) => {
        const item = state.items.find((notification) => notification.id === action.payload);
        if (item) {
          item.isRead = true;
        }
        if (state.latest?.id === action.payload) {
          state.latest.isRead = true;
        }
      });
  }
});

export default notificationsSlice.reducer;
