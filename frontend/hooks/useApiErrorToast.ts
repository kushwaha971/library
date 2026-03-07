import { useEffect, useRef } from 'react';
import { useAppDispatch } from './redux';
import { addToast } from '@/store/slices/uiSlice';

export const useApiErrorToast = (error: string | null | undefined, title = 'Request failed') => {
  const dispatch = useAppDispatch();
  const previousError = useRef<string | null>(null);

  useEffect(() => {
    if (!error || error === previousError.current) {
      return;
    }

    previousError.current = error;
    dispatch(
      addToast({
        title,
        message: error,
        tone: 'error'
      })
    );
  }, [dispatch, error, title]);
};
