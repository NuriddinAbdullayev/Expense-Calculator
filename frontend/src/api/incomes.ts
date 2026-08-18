import api from './axios';
import type { Income } from '../types/income';

export async function getIncomes() {
  const response = await api.get<Income[]>('/incomes');
  return response.data;
}

export async function createIncome(data: {
  source: string;
  amount: number;
  description?: string;
  date: string;
}) {
  const response = await api.post<Income>(
    '/incomes',
    data,
  );

  return response.data;
}

export async function updateIncome(
  id: number,
  data: {
    source: string;
    amount: number;
    description?: string;
    date: string;
  },
) {
  const response = await api.patch(
    `/incomes/${id}`,
    data,
  );

  return response.data;
}

export async function deleteIncome(id: number) {
  await api.delete(`/incomes/${id}`);
}