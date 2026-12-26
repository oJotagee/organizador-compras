'use client'

import { useMutation } from '@tanstack/react-query'
import { Trash2Icon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

import { ConfirmDelete } from '@/components/confirm-delete'
import { unwrap } from '@/lib/action-result'

import { deleteFolder } from '../_actions/delete-folder'

export function DeleteFolderButton({ id, name }: { id: string; name: string }) {
  const router = useRouter()

  const remove = useMutation({
    mutationFn: () => unwrap(deleteFolder(id)),
    onSuccess: () => {
      toast.success('Pasta excluída.')

      router.replace('/receitas')
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <ConfirmDelete
      title={`Excluir a pasta ${name}?`}
      description="As receitas dela continuam salvas, sem pasta."
      isPending={remove.isPending}
      onConfirm={() => remove.mutate()}
    >
      <Trash2Icon />
      Excluir pasta
    </ConfirmDelete>
  )
}
