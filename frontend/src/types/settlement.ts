export interface SettlementRequest {
  paidById: number;
  paidToId: number;
  amount: number;
}

export interface SettlementResponse {
  id: number;
  groupId: number;
  paidById: number;
  paidByName: string;
  paidToId: number;
  paidToName: string;
  recordedByUserId: number;
  recordedByName: string;
  amount: number;
  createdAt: string;
}
