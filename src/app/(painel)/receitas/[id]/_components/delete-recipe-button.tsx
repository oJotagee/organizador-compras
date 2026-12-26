'use client'

import { useMutation } from '@tanstack/react-query'
import { Trash2Icon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { ConfirmDelete } from '@/components/confirm-delete'
import { unwrap } from '@/lib/action-result'

import { deleteRecipe } from '../../_actions/delete-recipe'

export function DeleteRecipeButton({ id, title }: { id: string; title: string }) {
  const router = useRouter()

  const remove = useMutation({
    mutationFn: () => unwrap(deleteRecipe(id)),
    onSuccess: () => {
      toast.success('Receita excluída.')

      router.replace('/receitas')
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <ConfirmDelete
      title={`Excluir ${title}?`}
      description="A receita sai da sua lista e do cardápio, e não dá para recuperar."
      isPending={remove.isPending || remove.isSuccess}
      onConfirm={() => remove.mutate()}
    >
      <Trash2Icon />
      Excluir receita
    </ConfirmDelete>
  )
}
