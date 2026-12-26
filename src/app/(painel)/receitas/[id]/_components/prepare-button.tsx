'use client'

import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import type { PrepareInput } from '@/lib/preparation'

import { prepareRecipe } from '../../_actions/prepare-recipe'
import { undoPrepare } from '../../_actions/undo-prepare'

const list = new Intl.ListFormat('pt-BR', { type: 'conjunction' })

const showError = (error: Error) => toast.error(error.message)

type PrepareButtonProps = PrepareInput & { size?: 'default' | 'lg' }

export function PrepareButton({ size = 'lg', ...input }: PrepareButtonProps) {
  const undo = useMutation({
    mutationFn: (id: string) => unwrap(undoPrepare(id)),
    onSuccess: () => toast.success('Os alimentos voltaram para a geladeira.'),
    onError: showError,
  })

  const prepare = useMutation({
    mutationFn: () => unwrap(prepareRecipe(input)),
    onSuccess: ({ id, names }) => {
      if (!names.length) return toast.success('Preparada. Nada mudou na geladeira.')

      toast.success(`Preparada. Descontado da geladeira: ${list.format(names)}.`, {
        duration: 10_000,
        action: { label: 'Desfazer', onClick: () => undo.mutate(id) },
      })
    },
    onError: showError,
  })

  return (
    <Button
      size={size}
      className={size === 'lg' ? 'w-full' : undefined}
      disabled={prepare.isPending || undo.isPending}
      onClick={() => prepare.mutate()}
    >
      {prepare.isPending
        ? 'Descontando...'
        : size === 'lg'
          ? 'Marcar como preparada'
          : 'Já preparei'}
    </Button>
  )
}
