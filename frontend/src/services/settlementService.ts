import axiosInstance from '../api/axiosInstance';
import type {
  SettlementRequest,
  SettlementResponse,
} from '../types/settlement';

export const settlementService = {
  async getSettlements(groupId: number): Promise<SettlementResponse[]> {
    const response = await axiosInstance.get<SettlementResponse[]>(
      `/api/groups/${groupId}/settlements`
    );
    return response.data;
  },

  async createSettlement(
    groupId: number,
    payload: SettlementRequest
  ): Promise<SettlementResponse> {
    const response = await axiosInstance.post<SettlementResponse>(
      `/api/groups/${groupId}/settlements`,
      payload
    );
    return response.data;
  },
};
