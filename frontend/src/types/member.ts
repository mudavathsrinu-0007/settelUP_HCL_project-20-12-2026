export interface MemberResponse {
  id: number;
  name: string;
  email: string;
  linkedUserId: number | null;
  guest: boolean;
  registeredById: number | null;
  createdAt: string;
}

export interface MemberRequest {
  name: string;
  email: string;
}
