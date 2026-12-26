'use client'

import { ArrowRightIcon, LoaderCircleIcon } from 'lucide-react'
import { unstable_rethrow } from 'next/navigation'
import { useTransition } from 'react'
import { Controller } from 'react-hook-form'
import { toast } from 'sonner'

import { PasswordInput } from '@/components/password-input'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import { login } from '../_actions/login'
import { useLoginForm } from './use-login-form'

export function LoginForm() {
  const form = useLoginForm()

  const [isPending, startTransition] = useTransition()

  const SubmitIcon = isPending ? LoaderCircleIcon : ArrowRightIcon

  const onSubmit = form.handleSubmit((values) =>
    startTransition(async () => {
      try {
        const result = await login(values)

        if (result?.error) toast.error(result.error)
      } catch (error) {
        unstable_rethrow(error)

        toast.error('Sem conexão com o servidor. Tente de novo.')
      }
    }),
  )

  return (
    <form method="post" onSubmit={onSubmit} noValidate className="border-t pt-8">
      <FieldGroup>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="email">E-mail</FieldLabel>
              <Input
                {...field}
                id="email"
                type="email"
                autoComplete="username"
                placeholder="voce@email.com"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">Senha</FieldLabel>
              <PasswordInput
                {...field}
                id="password"
                autoComplete="current-password"
                aria-invalid={fieldState.invalid}
              />
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <Button type="submit" size="lg" disabled={isPending} className="justify-between">
          {isPending ? 'Entrando...' : 'Entrar'}
          <SubmitIcon className={isPending ? 'animate-spin' : undefined} />
        </Button>
      </FieldGroup>
    </form>
  )
}
