'use client'

import { useMutation } from '@tanstack/react-query'
import { ShoppingCartIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import { addToList } from '../../_actions/add-to-list'

type AddToListButtonProps = { recipeId: string; servings: number; submissionId: string }

export function AddToListButton(props: AddToListButtonProps) {
  const add = useMutation({
    mutationFn: () => unwrap(addToList(props)),
    onSuccess: (count) =>
      toast.success(
        count
          ? `${count} ${count === 1 ? 'ingrediente foi' : 'ingredientes foram'} para a lista.`
          : 'Tudo já está na geladeira ou na lista.',
      ),
    onError: (error) => toast.error(error.message),
  })

  return (
    <Button
      variant="secondary"
      size="lg"
      disabled={add.isPending || add.isSuccess}
      onClick={() => add.mutate()}
    >
      <ShoppingCartIcon />
      {add.isPending ? 'Um instante...' : add.isSuccess ? 'Na lista' : 'Pôr o que falta na lista'}
    </Button>
  )
}
