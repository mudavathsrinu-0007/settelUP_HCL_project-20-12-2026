import axiosInstance from '../api/axiosInstance';
import type { MemberRequest, MemberResponse } from '../types/member';

export const memberService = {
  async registerMember(payload: MemberRequest): Promise<MemberResponse> {
    const response = await axiosInstance.post<MemberResponse>(
      '/api/members',
      payload
    );
    return response.data;
  },

  async getMyMembers(): Promise<MemberResponse[]> {
    const response = await axiosInstance.get<MemberResponse[]>('/api/members');
    return response.data;
  },

  async findByEmail(email: string): Promise<MemberResponse> {
    const response = await axiosInstance.get<MemberResponse>(
      '/api/members/search',
      { params: { email } }
    );
    return response.data;
  },

  async deleteMember(memberId: number): Promise<void> {
    await axiosInstance.delete(`/api/members/${memberId}`);
  },
};
