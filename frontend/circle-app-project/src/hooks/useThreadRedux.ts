// hooks/useThread.ts
import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../redux/store'; // Gunakan import type untuk RootState
import { 
  fetchThreads, 
  fetchThreadsWithLimit,
  clearThreadsError,
  clearThreads,
  type Thread // Jika Thread juga type, gunakan import type
} from '../redux/slices/threadSlice';

export const useThreadRedux = () => {
  const dispatch = useDispatch();
  const threadsState = useSelector((state: RootState) => state.threads);

  // Get all threads
  const getThreads = useCallback(() => {
    dispatch(fetchThreads() as any);
  }, [dispatch]);

  // Get threads with limit
  const getThreadsWithLimit = useCallback((limit: number) => {
    dispatch(fetchThreadsWithLimit(limit) as any);
  }, [dispatch]);

  // Clear error
  const clearError = useCallback(() => {
    dispatch(clearThreadsError());
  }, [dispatch]);

  // Clear all threads from state
  const clearAllThreads = useCallback(() => {
    dispatch(clearThreads());
  }, [dispatch]);

  // Get thread by ID
  const getThreadById = useCallback((id: number) => {
    return threadsState.threads.find(thread => thread.id === id);
  }, [threadsState.threads]);

  // Get threads by user ID
  const getThreadsByUserId = useCallback((userId: number) => {
    return threadsState.threads.filter(thread => thread.user.id === userId);
  }, [threadsState.threads]);

  // Check if thread is liked by current user
  const isThreadLiked = useCallback((threadId: number) => {
    const thread = threadsState.threads.find(thread => thread.id === threadId);
    return thread?.isLiked || false;
  }, [threadsState.threads]);

  // Get threads count
  const getThreadsCount = useCallback(() => {
    return threadsState.threads.length;
  }, [threadsState.threads]);

  return {
    // State
    threads: threadsState.threads,
    loading: threadsState.loading,
    error: threadsState.error,
    
    // Actions (Read only)
    getThreads,
    getThreadsWithLimit,
    clearError,
    clearAllThreads,
    getThreadById,
    getThreadsByUserId,
    isThreadLiked,
    getThreadsCount,
  };
};