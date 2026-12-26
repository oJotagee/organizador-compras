'use client'

import { Controller, useFormContext } from 'react-hook-form'

import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'

import type { RecipeInput } from './recipe-schema'

type NumberFieldProps = {
  name: 'minutes' | 'servings' | 'calories' | 'protein' | 'carbs' | 'fat'
  label: string
}

export function NumberField({ name, label }: NumberFieldProps) {
  const { control } = useFormContext<RecipeInput>()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Input
            {...field}
            id={name}
            type="number"
            inputMode="numeric"
            min={0}
            value={Number.isFinite(field.value) ? (field.value ?? '') : ''}
            onChange={({ target }) =>
              field.onChange(target.value === '' ? null : Number(target.value))
            }
            aria-invalid={fieldState.invalid}
          />
          <FieldError errors={[fieldState.error]} />
        </Field>
      )}
    />
  )
}
