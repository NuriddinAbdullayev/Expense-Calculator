import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { createExpense } from '../api/expenses';

export function useCreateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createExpense,

    onSuccess() {
      queryClient.invalidateQueries();
      queryClient.invalidateQueries({
        queryKey: ['expenses'],
      });
    },
  });
}