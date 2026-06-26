export type OperationType = 'income' | 'expense' | 'debt';
export type TimeFilter = 'today' | 'month' | 'year';

export interface Operation {
  id: string;
  title: string;
  amount: number;
  type: OperationType;
  note?: string;
  date: string;
}
