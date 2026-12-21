import type { MemberResponse } from './member';

export interface GroupResponse {
  id: number;
  name: string;
  description?: string | null;
  createdById: number;
  createdByName: string;
  members: MemberResponse[];
  createdAt: string;
}

export interface GroupRequest {
  name: string;
  description?: string;
}

export interface AddMemberRequest {
  memberId?: number;
  email?: string;
}
