'use client'

import { useMutation } from '@tanstack/react-query'
import { Trash2Icon } from 'lucide-react'
import { Controller } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { unwrap } from '@/lib/action-result'
import type { CustomIngredient } from '@/lib/ingredients'
import { CreateIngredientHint } from '../../_components/create-ingredient-hint'

import { IngredientInput } from '../../_components/ingredient-input'
import { createPantryItem } from '../_actions/create-pantry-item'
import { deletePantryItem } from '../_actions/delete-pantry-item'
import { updatePantryItem } from '../_actions/update-pantry-item'
import type { PantryInput, PantryItemView } from './pantry-schema'
import { toPantryInput, usePantryForm } from './use-pantry-form'

const FIELDS = [
  { name: 'name', label: 'Nome', placeholder: 'Tomate', type: 'text' },
  { name: 'quantity', label: 'Quantidade (opcional)', placeholder: '500 g', type: 'text' },
  { name: 'expiresAt', label: 'Validade (opcional)', placeholder: '', type: 'date' },
] as const

const showError = (error: Error) => toast.error(error.message)

type PantryFormProps = {
  item: PantryItemView | null
  custom: CustomIngredient[]
  onDone: () => void
}

export function PantryForm({ item, custom, onDone }: PantryFormProps) {
  const form = usePantryForm(item)

  const save = useMutation({
    mutationFn: (values: PantryInput) =>
      unwrap(item ? updatePantryItem(item.id, values) : createPantryItem(values)),
    onSuccess: () => {
      onDone()

      toast.success(item ? 'Alimento atualizado.' : 'Alimento adicionado à geladeira.')
    },
    onError: showError,
  })

  const restore = useMutation({
    mutationFn: (values: PantryInput) => unwrap(createPantryItem(values)),
    onSuccess: () => toast.success('O alimento voltou para a geladeira.'),
    onError: showError,
  })

  const remove = useMutation({
    mutationFn: (removed: PantryItemView) => unwrap(deletePantryItem(removed.id)),
    onSuccess: (_, removed) => {
      onDone()

      toast.success(`${removed.name} saiu da geladeira.`, {
        duration: 5000,
        action: { label: 'Desfazer', onClick: () => restore.mutate(toPantryInput(removed)) },
      })
    },
    onError: showError,
  })

  const isPending = save.isPending || remove.isPending

  return (
    <form method="post" onSubmit={form.handleSubmit((values) => save.mutate(values))} noValidate>
      <FieldGroup>
        {FIELDS.map(({ name, label, placeholder, type }) => (
          <Controller
            key={name}
            name={name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`pantry-${name}`}>{label}</FieldLabel>
                {name === 'name' ? (
                  <IngredientInput
                    {...field}
                    id={`pantry-${name}`}
                    placeholder={placeholder}
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                    custom={custom}
                  />
                ) : (
                  <Input
                    {...field}
                    id={`pantry-${name}`}
                    type={type}
                    placeholder={placeholder}
                    autoComplete="off"
                    aria-invalid={fieldState.invalid}
                  />
                )}
                <FieldError errors={[fieldState.error]} />
                {name === 'name' && <CreateIngredientHint name={field.value} custom={custom} />}
              </Field>
            )}
          />
        ))}
        <div className="flex gap-2">
          {item && (
            <Button
              type="button"
              variant="secondary"
              disabled={isPending}
              onClick={() => remove.mutate(item)}
            >
              <Trash2Icon />
              Excluir
            </Button>
          )}
          <Button type="submit" disabled={isPending} className="flex-1">
            {save.isPending ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </FieldGroup>
    </form>
  )
}
