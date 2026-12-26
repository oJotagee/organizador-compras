'use client'

import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import { fillPhotos } from '../_actions/fill-photos'

export function FillPhotosButton({ count }: { count: number }) {
  const fill = useMutation({
    mutationFn: () => unwrap(fillPhotos()),
    onSuccess: ({ filled, missing }) => {
      if (missing) {
        return toast.warning(
          `${filled} atualizadas e ${missing} ainda sem foto. Confira a chave do Unsplash ou tente de novo.`,
        )
      }

      toast.success('Fotos atualizadas.')
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <Button
      variant="secondary"
      className="mt-2"
      disabled={fill.isPending}
      onClick={() => fill.mutate()}
    >
      {fill.isPending ? 'Buscando fotos...' : `Buscar fotos que faltam (${count})`}
    </Button>
  )
}
