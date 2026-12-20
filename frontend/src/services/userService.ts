import axiosInstance from '../api/axiosInstance';
import type { User } from '../types/auth';

export const userService = {
  async getAllUsers(): Promise<User[]> {
    const response = await axiosInstance.get<User[]>(
      '/api/admin/users'
    );
    return response.data;
  },

  async getUserById(id: number): Promise<User> {
    const response = await axiosInstance.get<User>(
      `/api/admin/users/${id}`
    );
    return response.data;
  },

  async deleteUser(id: number): Promise<void> {
    await axiosInstance.delete(`/api/admin/users/${id}`);
  },
};
