import axiosInstance from '../api/axiosInstance';
import type { BalanceResponse, DebtResponse } from '../types/balance';

export const balanceService = {
  async getBalances(groupId: number): Promise<BalanceResponse[]> {
    const response = await axiosInstance.get<BalanceResponse[]>(
      `/api/groups/${groupId}/balances`
    );
    return response.data;
  },

  async getDebts(groupId: number): Promise<DebtResponse[]> {
    const response = await axiosInstance.get<DebtResponse[]>(
      `/api/groups/${groupId}/debts`
    );
    return response.data;
  },
};
