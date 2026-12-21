export interface BalanceResponse {
  memberId: number;
  memberName: string;
  linkedUserId: number | null;
  guest: boolean;
  totalPaid: number;
  totalShare: number;
  totalSettledPaid: number;
  totalSettledReceived: number;
  netBalance: number;
}

export interface DebtResponse {
  fromMemberId: number;
  fromMemberName: string;
  fromLinkedUserId: number | null;
  fromGuest: boolean;
  toMemberId: number;
  toMemberName: string;
  amount: number;
}

export interface GroupBalanceSummary {
  groupId: number;
  groupName: string;
  netBalance: number;
}

export interface DashboardSummary {
  totalOwed: number;
  totalReceivable: number;
  netBalance: number;
  groupBalances: GroupBalanceSummary[];
}
