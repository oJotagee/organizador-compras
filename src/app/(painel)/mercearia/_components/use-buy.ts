import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { unwrap } from '@/lib/action-result'
import { buyItem } from '../_actions/buy-item'
import { undoBuy } from '../_actions/undo-buy'
import type { BuyInput } from './shopping-schema'

const showError = (error: Error) => toast.error(error.message)

export function useUndoBuy() {
  return useMutation({
    mutationFn: (id: string) => unwrap(undoBuy(id)),
    onSuccess: () => toast.success('Desfeito. O item saiu da geladeira.'),
    onError: showError,
  })
}

export function useBuy(name: string) {
  const undo = useUndoBuy()

  return useMutation({
    mutationFn: (input: BuyInput) => unwrap(buyItem(input)),
    onSuccess: ({ id }) =>
      toast.success(`${name} foi para a geladeira.`, {
        action: { label: 'Desfazer', onClick: () => undo.mutate(id) },
      }),
    onError: showError,
  })
}
