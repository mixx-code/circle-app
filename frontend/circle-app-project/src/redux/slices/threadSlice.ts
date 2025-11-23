import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import type { PayloadAction } from '@reduxjs/toolkit';

// Types untuk Thread
export interface User {
  id: number;
  username: string;
  full_name: string;
  photo_profile: string;
}

export interface Thread {
  id: number;
  content: string;
  image: string;
  number_of_replies: number;
  created_at: string;
  created_by: number;
  updated_at: string;
  updated_by: number;
  user: User;
  likes: number;
  replies: number;
  isLiked?: boolean;
}

export interface ThreadsResponse {
  code: number;
  status: string;
  message: string;
  data: Thread[];
}

export interface ThreadsState {
  threads: Thread[];
  loading: boolean;
  error: string | null;
}

// Initial state untuk threads
const initialThreadsState: ThreadsState = {
  threads: [],
  loading: false,
  error: null,
};

// Async thunk untuk get threads
export const fetchThreads = createAsyncThunk(
  'threads/fetchThreads',
  async (_, { rejectWithValue }) => {
    try {
      // Ambil token dari localStorage
      const token = localStorage.getItem('token');
      
      if (!token) {
        return rejectWithValue('User not authenticated');
      }

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      };

      const response = await fetch('http://localhost:3000/api/v1/threads', {
        method: 'GET',
        headers: headers,
      });

      const data: ThreadsResponse = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch threads');
      }

      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch threads');
    }
  }
);

// Async thunk untuk get threads dengan limit
export const fetchThreadsWithLimit = createAsyncThunk(
  'threads/fetchThreadsWithLimit',
  async (limit: number, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        return rejectWithValue('User not authenticated');
      }

      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      };

      const response = await fetch(`http://localhost:3000/api/v1/threads?limit=${limit}`, {
        method: 'GET',
        headers: headers,
      });

      const data: ThreadsResponse = await response.json();

      if (!response.ok) {
        return rejectWithValue(data.message || 'Failed to fetch threads');
      }

      return data;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Failed to fetch threads');
    }
  }
);

// Threads slice
const threadsSlice = createSlice({
  name: 'threads',
  initialState: initialThreadsState,
  reducers: {
    clearThreadsError: (state) => {
      state.error = null;
    },
    clearThreads: (state) => {
      state.threads = [];
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch threads
      .addCase(fetchThreads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchThreads.fulfilled, (state, action) => {
        state.loading = false;
        state.threads = action.payload.data;
        state.error = null;
      })
      .addCase(fetchThreads.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch threads with limit
      .addCase(fetchThreadsWithLimit.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchThreadsWithLimit.fulfilled, (state, action) => {
        state.loading = false;
        state.threads = action.payload.data;
        state.error = null;
      })
      .addCase(fetchThreadsWithLimit.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { 
  clearThreadsError, 
  clearThreads,
} = threadsSlice.actions;

export default threadsSlice.reducer;