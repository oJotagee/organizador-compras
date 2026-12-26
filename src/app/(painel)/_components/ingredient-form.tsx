'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Controller, FormProvider, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { unwrap } from '@/lib/action-result'
import { ALLERGENS } from '@/lib/allergens'
import type { CustomIngredient } from '@/lib/ingredients'
import { saveCustomIngredient } from '../_actions/save-custom-ingredient'
import { ChoiceChips } from './choice-chips'
import { type IngredientInput, ingredientSchema } from './ingredient-schema'
import { PhotoField } from './photo-field'

const UNITS = [
  { value: 'UN', label: 'Unidades' },
  { value: 'G', label: 'Gramas' },
  { value: 'ML', label: 'Mililitros' },
]

type IngredientFormProps = {
  name?: string
  ingredient?: CustomIngredient
  onDone: () => void
}

export function IngredientForm({ name = '', ingredient, onDone }: IngredientFormProps) {
  const [isUploading, setIsUploading] = useState(false)

  const form = useForm<IngredientInput>({
    resolver: zodResolver(ingredientSchema),
    defaultValues: {
      name: ingredient?.name ?? name,
      photoUrl: ingredient?.photoUrl ?? null,
      defaultUnit: ingredient?.defaultUnit ?? null,
      contains: ingredient?.contains ?? [],
      containsNone: Boolean(ingredient?.containsChecked && !ingredient.contains.length),
    },
  })

  const save = useMutation({
    mutationFn: (values: IngredientInput) => unwrap(saveCustomIngredient(values, ingredient?.id)),
    onSuccess: () => {
      onDone()
      toast.success(ingredient ? 'Ingrediente atualizado.' : 'Ingrediente criado.')
    },
    onError: (error) => toast.error(error.message),
  })

  const containsNone = form.watch('containsNone')

  return (
    <FormProvider {...form}>
      <form
        method="post"
        noValidate
        onSubmit={(event) => {
          event.stopPropagation()
          form.handleSubmit((values) => save.mutate(values))(event)
        }}
      >
        <FieldGroup>
          <PhotoField alt="Foto do ingrediente" onPendingChange={setIsUploading} />
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="ingredient-name">Nome</FieldLabel>
                <Input
                  {...field}
                  id="ingredient-name"
                  placeholder="Geleia de morango"
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            name="defaultUnit"
            control={form.control}
            render={({ field }) => (
              <Field>
                <FieldLabel htmlFor="ingredient-unit">Medida (opcional)</FieldLabel>
                <Select
                  items={UNITS}
                  value={field.value ?? 'UN'}
                  onValueChange={(value) => field.onChange(value)}
                >
                  <SelectTrigger id="ingredient-unit" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {UNITS.map(({ value, label }) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FieldDescription>
                  Vale quando você escrever só o número na quantidade.
                </FieldDescription>
              </Field>
            )}
          />
          <Controller
            name="contains"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <p id="ingredient-contains" className="text-sm font-medium">
                  O que contém
                </p>
                <ChoiceChips
                  labelledBy="ingredient-contains"
                  options={ALLERGENS}
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value)
                    form.setValue('containsNone', false)
                  }}
                />
                <Button
                  type="button"
                  variant={containsNone ? 'default' : 'secondary'}
                  aria-pressed={containsNone}
                  className="w-fit font-medium"
                  onClick={() => {
                    field.onChange([])
                    form.setValue('containsNone', !containsNone)
                  }}
                >
                  Nenhum destes
                </Button>
                <FieldDescription>
                  Veja no rótulo. Sem marcar nada, receitas com ele ficam fora do cardápio
                  automático de quem tem alergia.
                </FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Button type="submit" disabled={save.isPending || isUploading}>
            {save.isPending ? 'Salvando...' : 'Salvar ingrediente'}
          </Button>
        </FieldGroup>
      </form>
    </FormProvider>
  )
}
