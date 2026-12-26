'use client'

import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import { generateWeek } from '../_actions/generate-week'

export function GenerateButton({ planned, replaceable }: { planned: number; replaceable: number }) {
  const [isAsking, setIsAsking] = useState(false)

  const generate = useMutation({
    mutationFn: () => unwrap(generateWeek()),
    onSuccess: ({ filled, missing }) => {
      if (!missing) return toast.success('Semana montada.')

      toast.warning(
        `${filled} refeições montadas e ${missing} sem receita. Escolha uma sua ou gere de novo.`,
        { duration: 10_000 },
      )
    },
    onError: (error) => toast.error(error.message),
  })

  function start() {
    setIsAsking(false)

    generate.mutate()
  }

  return (
    <>
      <Button
        variant={planned ? 'secondary' : 'default'}
        size={planned ? 'default' : 'lg'}
        disabled={generate.isPending}
        onClick={() => (replaceable ? setIsAsking(true) : start())}
      >
        {generate.isPending
          ? 'Montando, até 2 minutos...'
          : planned
            ? 'Gerar de novo'
            : 'Gerar semana'}
      </Button>
      <AlertDialog open={isAsking} onOpenChange={setIsAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Gerar a semana de novo?</AlertDialogTitle>
            <AlertDialogDescription>
              {replaceable === 1
                ? '1 refeição será substituída.'
                : `${replaceable} refeições serão substituídas.`}{' '}
              As fixadas e as já preparadas ficam como estão.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button onClick={start}>Gerar de novo</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
