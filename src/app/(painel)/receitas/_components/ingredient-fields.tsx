'use client'

import { PlusIcon } from 'lucide-react'
import { Controller, useFieldArray, useFormContext } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import type { CustomIngredient } from '@/lib/ingredients'
import { CreateIngredientHint } from '../../_components/create-ingredient-hint'

import { IngredientInput } from '../../_components/ingredient-input'
import type { RecipeInput } from './recipe-schema'
import { RowControls } from './row-controls'

export function IngredientFields({ custom }: { custom: CustomIngredient[] }) {
  const { control, formState } = useFormContext<RecipeInput>()

  const { fields, append, move, remove } = useFieldArray({ control, name: 'ingredients' })

  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight">Ingredientes</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        A quantidade pode ficar vazia, como em sal a gosto.
      </p>
      <ul className="mt-4 grid gap-4">
        {fields.map((row, index) => (
          <li
            key={row.id}
            className="grid grid-cols-[1fr_auto] gap-2 border-b pb-4 md:grid-cols-[1fr_12rem_auto]"
          >
            <Controller
              name={`ingredients.${index}.name`}
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="col-span-2 md:col-span-1">
                  <IngredientInput
                    {...field}
                    custom={custom}
                    placeholder="Ingrediente"
                    autoComplete="off"
                    aria-label={`Ingrediente ${index + 1}`}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                  <CreateIngredientHint name={field.value} custom={custom} />
                </Field>
              )}
            />
            <Controller
              name={`ingredients.${index}.quantity`}
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <Input
                    {...field}
                    placeholder="2 xícaras"
                    autoComplete="off"
                    aria-label={`Quantidade do ingrediente ${index + 1}`}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <RowControls
              label="ingrediente"
              index={index}
              total={fields.length}
              onMove={move}
              onRemove={remove}
            />
          </li>
        ))}
      </ul>
      <FieldError errors={[formState.errors.ingredients?.root]} />
      <Button
        type="button"
        variant="secondary"
        className="mt-4"
        onClick={() => append({ name: '', quantity: '' })}
      >
        <PlusIcon />
        Ingrediente
      </Button>
    </section>
  )
}
