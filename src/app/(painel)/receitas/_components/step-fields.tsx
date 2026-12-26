'use client'

import { PlusIcon } from 'lucide-react'
import { Controller, useFieldArray, useFormContext } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Field, FieldError } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'

import type { RecipeInput } from './recipe-schema'
import { RowControls } from './row-controls'

export function StepFields() {
  const { control, formState } = useFormContext<RecipeInput>()

  const { fields, append, move, remove } = useFieldArray({ control, name: 'steps' })

  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight">Modo de preparo</h2>
      <ol className="mt-4 grid gap-4">
        {fields.map((row, index) => (
          <li key={row.id} className="border-b pb-3">
            <Controller
              name={`steps.${index}.text`}
              control={control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <Textarea
                    {...field}
                    placeholder="Descreva este passo"
                    aria-label={`Passo ${index + 1}`}
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />
            <div className="mt-1 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Passo {index + 1}</span>
              <RowControls
                label="passo"
                index={index}
                total={fields.length}
                onMove={move}
                onRemove={remove}
              />
            </div>
          </li>
        ))}
      </ol>
      <FieldError errors={[formState.errors.steps?.root]} />
      <Button
        type="button"
        variant="secondary"
        className="mt-4"
        onClick={() => append({ text: '' })}
      >
        <PlusIcon />
        Passo
      </Button>
    </section>
  )
}
