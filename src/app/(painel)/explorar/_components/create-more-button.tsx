'use client'

import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import { createMore } from '../_actions/create-more'

const LABEL = 'Criando, até 1 minuto...'

export function CreateMoreButton() {
  const create = useMutation({
    mutationFn: (fromHome: boolean) => unwrap(createMore(fromHome)),
    onSuccess: ({ created, withoutPhoto }) => {
      toast.success(created === 1 ? '1 receita criada.' : `${created} receitas criadas.`)

      if (withoutPhoto) {
        toast.warning(`${withoutPhoto} sem foto. Confira a chave do Unsplash.`)
      }
    },
    onError: (error) => toast.error(error.message),
  })

  const isCreating = (fromHome: boolean) => create.isPending && create.variables === fromHome

  return (
    <div className="flex flex-wrap gap-2">
      <Button disabled={create.isPending} onClick={() => create.mutate(true)}>
        {isCreating(true) ? LABEL : 'Criar com o que tenho'}
      </Button>
      <Button variant="secondary" disabled={create.isPending} onClick={() => create.mutate(false)}>
        {isCreating(false) ? LABEL : 'Criar outras ideias'}
      </Button>
    </div>
  )
}
