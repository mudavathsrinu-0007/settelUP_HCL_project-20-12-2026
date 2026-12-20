import axiosInstance from '../api/axiosInstance';
import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '../types/auth';

export const authService = {
  async register(
    data: RegisterRequest
  ): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>(
      '/api/auth/register',
      data
    );
    return response.data;
  },

  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await axiosInstance.post<AuthResponse>(
      '/api/auth/login',
      data
    );
    return response.data;
  },

  async getCurrentUser(): Promise<User> {
    const response = await axiosInstance.get<User>('/api/users/me');
    return response.data;
  },

  async logout(): Promise<void> {
    await axiosInstance.post('/api/auth/logout');
  },
};
