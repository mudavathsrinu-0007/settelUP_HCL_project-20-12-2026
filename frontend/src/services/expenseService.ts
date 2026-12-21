import axiosInstance from '../api/axiosInstance';
import type { ExpenseRequest, ExpenseResponse } from '../types/expense';

export const expenseService = {
  async getExpenses(groupId: number): Promise<ExpenseResponse[]> {
    const response = await axiosInstance.get<ExpenseResponse[]>(
      `/api/groups/${groupId}/expenses`
    );
    return response.data;
  },

  async createExpense(
    groupId: number,
    payload: ExpenseRequest
  ): Promise<ExpenseResponse> {
    const response = await axiosInstance.post<ExpenseResponse>(
      `/api/groups/${groupId}/expenses`,
      payload
    );
    return response.data;
  },
};
