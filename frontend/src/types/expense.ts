export type SplitType = 'EQUAL' | 'EXACT' | 'PERCENTAGE';

export interface ExpenseSplitRequest {
  memberId: number;
  value?: number;
}

export interface ExpenseRequest {
  description: string;
  amount: number;
  paidById: number;
  splitType: SplitType;
  splits: ExpenseSplitRequest[];
}

export interface ExpenseSplitResponse {
  memberId: number;
  memberName: string;
  amount: number;
}

export interface ExpenseResponse {
  id: number;
  groupId: number;
  description: string;
  amount: number;
  paidById: number;
  paidByName: string;
  splitType: SplitType;
  splits: ExpenseSplitResponse[];
  createdAt: string;
}
