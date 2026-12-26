'use client'

import { unstable_rethrow } from 'next/navigation'
import { useEffect, useTransition } from 'react'
import { Controller } from 'react-hook-form'
import { toast } from 'sonner'

import { PasswordInput } from '@/components/password-input'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'

import { changePassword } from '../_actions/change-password'
import { usePasswordForm } from './use-password-form'

const FIELDS = [
  { name: 'currentPassword', label: 'Senha atual', autoComplete: 'current-password' },
  { name: 'newPassword', label: 'Nova senha', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Repita a nova senha', autoComplete: 'new-password' },
] as const

export function PasswordForm({ changedAt }: { changedAt?: string }) {
  const form = usePasswordForm()

  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    if (!changedAt) return

    toast.success('Senha trocada. As outras sessões foram encerradas.', { id: changedAt })

    window.history.replaceState(null, '', '/conta')
  }, [changedAt])

  const onSubmit = form.handleSubmit((values) =>
    startTransition(async () => {
      try {
        const result = await changePassword(values)

        if (result?.error) toast.error(result.error)
      } catch (error) {
        unstable_rethrow(error)

        toast.error('Sem conexão com o servidor. Tente de novo.')
      }
    }),
  )

  return (
    <form method="post" onSubmit={onSubmit} noValidate>
      <FieldGroup>
        {FIELDS.map(({ name, label, autoComplete }) => (
          <Controller
            key={name}
            name={name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={name}>{label}</FieldLabel>
                <PasswordInput
                  {...field}
                  id={name}
                  autoComplete={autoComplete}
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
        <Button type="submit" disabled={isPending} className="self-start">
          {isPending ? 'Trocando...' : 'Trocar senha'}
        </Button>
      </FieldGroup>
    </form>
  )
}
