import { useAppDispatch, useAppSelector } from '../redux/hooks';
import { loginUser, logout, clearError, setCredentials, registerUser } from '../redux/slices/authSlice';
import type { LoginCredentials, RegisterCredentials, User } from '../redux/slices/authSlice';

export const useAuthRedux = () => {
  const dispatch = useAppDispatch();
  
  // Ambil state dari Redux store
  const { user, token, isAuthenticated, loading, error } = useAppSelector((state) => state.auth);

  // Login function
  const login = async (credentials: LoginCredentials) => {
    const result = await dispatch(loginUser(credentials));
    return result;
  };

  const register = async (credentials: RegisterCredentials) => {
    const result = await dispatch(registerUser(credentials));
    return result;
  };

  // Logout function
  const signOut = () => {
    dispatch(logout());
  };

  // Clear error function
  const resetError = () => {
    dispatch(clearError());
  };

  // Set credentials manually
  const setAuthCredentials = (user: User, token: string) => {
    dispatch(setCredentials({ user, token }));
  };

  // Return semua state dan functions
  return {
    // State
    user,
    token,
    isAuthenticated,
    loading,
    error,
    
    // Actions
    login,
    register,
    logout: signOut,
    clearError: resetError,
    setCredentials: setAuthCredentials,
  };
};