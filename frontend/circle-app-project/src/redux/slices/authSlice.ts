import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';

// Types - sesuaikan dengan response API Anda
export interface User {
    id: string;
    email: string;
    username: string;
}

export interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

// Sesuaikan dengan API yang menggunakan 'identifier'
export interface LoginCredentials {
    identifier: string; // Bisa email atau username
    password: string;
}

export interface RegisterCredentials {
    full_name: string
    username: string;
    email: string;
    password: string;
}

// Initial state
const initialState: AuthState = {
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: false,
    loading: false,
    error: null,
};

// Async thunk for login - sesuaikan dengan API Anda
export const loginUser = createAsyncThunk(
    'auth/login',
    async (credentials: LoginCredentials, { rejectWithValue }) => {
        try {
            // Ganti dengan API endpoint Anda
            const response = await fetch('http://localhost:3000/api/v1/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials),
            });

            const data = await response.json();

            if (!response.ok) {
                return rejectWithValue(data.message || 'Login failed');
            }

            // Sesuaikan dengan response API Anda
            const token = data.data.token || data.token;

            console.log('ini token: ', token)

            if (token) {
                localStorage.setItem('token', token);
            }

            return data;
        } catch (error: any) {
            return rejectWithValue(error.message || 'Login failed');
        }
    }
);

export const registerUser = createAsyncThunk(
    'auth/register',
    async (credentials: RegisterCredentials, { rejectWithValue }) => {
        try {
            const response = await fetch('http://localhost:3000/api/v1/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials),
            });

            const data = await response.json();

            if (!response.ok) {
                return rejectWithValue(data.message || 'Register failed');
            }

            const responseData = data.data;
            
            if (responseData.token) {
                localStorage.setItem('token', responseData.token);
                console.log('💾 Token saved to localStorage in registerUser');
            }
            
            return {
                user: {
                    id: responseData.user_id.toString(),
                    email: responseData.email,
                    username: responseData.username,
                    full_name: responseData.full_name
                },
                token: responseData.token
            };
            
        } catch (error: any) {
            return rejectWithValue(error.message || 'Register failed');
        }
    }
);



// Auth slice
const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = !!localStorage.getItem('token');
            state.loading = false;
            state.error = null;
            localStorage.removeItem('token');
        },
        clearError: (state) => {
            state.error = null;
        },
        setCredentials: (state, action: PayloadAction<{ user: User; token: string }>) => {
            state.user = action.payload.user;
            state.token = action.payload.token;
            state.isAuthenticated = true;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(registerUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload.user;
                state.token = action.payload.token;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(registerUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            // Login
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                // Sesuaikan dengan response API Anda
                state.user = action.payload.data?.user || action.payload.user;
                state.token = action.payload.data?.token || action.payload.token;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
                state.isAuthenticated = false;
            });
    },
});






export const { logout, clearError, setCredentials } = authSlice.actions;
export default authSlice.reducer;