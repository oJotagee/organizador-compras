'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'
import { type PreferencesInput, preferencesSchema } from '@/lib/preferences'
import { savePreferences } from '../_actions/save-preferences'
import { STEPS, TITLE_ID } from './preference-steps'

export function PreferencesForm({ defaultValues }: { defaultValues: PreferencesInput }) {
  const router = useRouter()
  const heading = useRef<HTMLHeadingElement>(null)
  const [position, setPosition] = useState(0)
  const form = useForm({ resolver: zodResolver(preferencesSchema), defaultValues })

  const save = useMutation({
    mutationFn: (values: PreferencesInput) => unwrap(savePreferences(values)),
    onSuccess: ({ hasSwift }) => {
      toast.success('Preferências salvas.')

      if (!hasSwift) toast.error('A Swift não respondeu para esse CEP e ficou de fora dos preços.')

      router.replace('/inicio')
    },
    onError: (error) => toast.error(error.message),
  })

  const step = STEPS[position]
  const isLast = position === STEPS.length - 1
  const isPending = save.isPending || save.isSuccess

  function goTo(next: number) {
    setPosition(next)
    heading.current?.focus()
  }

  async function handleNext() {
    if (!(await form.trigger(step.name))) return
    if (!isLast) return goTo(position + 1)

    await form.handleSubmit((values) => save.mutate(values))()
  }

  return (
    <FormProvider {...form}>
      <form
        method="post"
        noValidate
        className="max-w-xl"
        onSubmit={(event) => {
          event.preventDefault()
          handleNext()
        }}
      >
        <p className="text-sm text-muted-foreground">
          Preferências, {position + 1} de {STEPS.length}
        </p>
        <progress
          value={position + 1}
          max={STEPS.length}
          aria-label="Progresso"
          className="mt-2 block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-card [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-card [&::-webkit-progress-value]:bg-primary"
        />
        <h1
          ref={heading}
          id={TITLE_ID}
          tabIndex={-1}
          className="mt-8 text-2xl leading-tight font-bold tracking-tight text-balance outline-none md:text-3xl"
        >
          {step.title}
        </h1>
        <p className="mt-2 text-muted-foreground">{step.description}</p>
        <div key={step.name} className="mt-6 min-h-44">
          {step.content}
        </div>
        <div className="mt-6 flex gap-2">
          {position > 0 && (
            <Button
              type="button"
              variant="secondary"
              size="lg"
              disabled={isPending}
              onClick={() => goTo(position - 1)}
            >
              Voltar
            </Button>
          )}
          <Button type="submit" size="lg" disabled={isPending} className="flex-1">
            {isPending ? 'Salvando...' : isLast ? 'Salvar preferências' : 'Continuar'}
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
