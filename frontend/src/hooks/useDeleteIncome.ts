import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';

import { deleteIncome } from '../api/incomes';

export function useDeleteIncome() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteIncome,

    onSuccess() {
      queryClient.invalidateQueries();
      queryClient.invalidateQueries({
        queryKey: ['income'],
      });
    },
  });
}