import axiosInstance from '../api/axiosInstance';
import type {
  AddMemberRequest,
  GroupRequest,
  GroupResponse,
} from '../types/group';

export const groupService = {
  async getMyGroups(): Promise<GroupResponse[]> {
    const response = await axiosInstance.get<GroupResponse[]>('/api/groups');
    return response.data;
  },

  async getGroup(groupId: number): Promise<GroupResponse> {
    const response = await axiosInstance.get<GroupResponse>(
      `/api/groups/${groupId}`
    );
    return response.data;
  },

  async createGroup(payload: GroupRequest): Promise<GroupResponse> {
    const response = await axiosInstance.post<GroupResponse>(
      '/api/groups',
      payload
    );
    return response.data;
  },

  async addMember(
    groupId: number,
    payload: AddMemberRequest
  ): Promise<GroupResponse> {
    const response = await axiosInstance.post<GroupResponse>(
      `/api/groups/${groupId}/members`,
      payload
    );
    return response.data;
  },

  async removeMember(
    groupId: number,
    memberId: number
  ): Promise<GroupResponse> {
    const response = await axiosInstance.delete<GroupResponse>(
      `/api/groups/${groupId}/members/${memberId}`
    );
    return response.data;
  },

  async deleteGroup(groupId: number): Promise<void> {
    await axiosInstance.delete(`/api/groups/${groupId}`);
  },
};
