import { api } from '../../../services/axiosInstance';

export interface ManualCashMovement {
  id: string;
  type: 'IN' | 'OUT';
  amount: string;
  concept: string;
  createdAt: string;
}

export interface CashShiftResponse {
  id: string;
  cashRegisterId: string;
  status: 'OPEN' | 'CLOSED';
  openedAt: string;
  closedAt: string | null;
  openingAmount: string;
  manualIncome: string;
  manualExpense: string;
  expectedManualCash: string;
  countedAmount: string | null;
  expectedAtClose: string | null;
  differenceAmount: string | null;
  movements: ManualCashMovement[];
  reconciliationScope: 'MANUAL_ONLY';
}

export const currentCashShift = async (cashRegisterId: string) =>
  (await api.get<CashShiftResponse | null>(`cash-shifts/current/${encodeURIComponent(cashRegisterId)}`)).data;

export const cashShiftHistory = async (cashRegisterId: string) =>
  (await api.get<CashShiftResponse[]>(`cash-shifts/history/${encodeURIComponent(cashRegisterId)}`)).data;

export const openCashShift = async (cashRegisterId: string, openingAmount: string) =>
  (await api.post<CashShiftResponse>('cash-shifts/open', { cashRegisterId, openingAmount })).data;

export const registerManualMovement = async (
  shiftId: string, data: { type: 'IN' | 'OUT'; amount: string; concept: string },
) => (await api.post(`cash-shifts/${encodeURIComponent(shiftId)}/movements`, data)).data;

export const closeCashShift = async (shiftId: string, countedAmount: string) =>
  (await api.post<CashShiftResponse>(`cash-shifts/${encodeURIComponent(shiftId)}/close`, { countedAmount })).data;
