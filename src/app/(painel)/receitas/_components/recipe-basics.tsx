'use client'

import { Controller, useFormContext } from 'react-hook-form'

import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { Textarea } from '@/components/ui/textarea'
import { MEALS } from '@/lib/meals'
import { ChoiceChips } from '../../_components/choice-chips'
import { NumberField } from './number-field'
import type { RecipeInput } from './recipe-schema'

const NO_FOLDER = 'none'

export function RecipeBasics({ folders }: { folders: { id: string; name: string }[] }) {
  const { control } = useFormContext<RecipeInput>()

  const options = [
    { value: NO_FOLDER, label: 'Sem pasta' },
    ...folders.map(({ id, name }) => ({ value: id, label: name })),
  ]

  return (
    <FieldGroup>
      <Controller
        name="title"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="title">Nome</FieldLabel>
            <Input
              {...field}
              id="title"
              placeholder="Arroz com frango"
              autoComplete="off"
              aria-invalid={fieldState.invalid}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <div className="grid grid-cols-2 items-start gap-4">
        <NumberField name="servings" label="Porções" />
        <NumberField name="minutes" label="Tempo (min)" />
      </div>
      <Controller
        name="folderId"
        control={control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="folder">Pasta</FieldLabel>
            <Select
              items={options}
              value={field.value ?? NO_FOLDER}
              onValueChange={(value) => field.onChange(value === NO_FOLDER ? null : value)}
            >
              <SelectTrigger id="folder" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {options.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
      />
      <Controller
        name="lunchbox"
        control={control}
        render={({ field }) => (
          <Field orientation="horizontal" className="min-h-11">
            <Checkbox
              id="lunchbox"
              checked={field.value}
              onCheckedChange={(checked) => field.onChange(checked === true)}
              onBlur={field.onBlur}
            />
            <FieldLabel htmlFor="lunchbox" className="flex-1 py-2 font-normal">
              Boa para marmita: dá para fazer antes e comer fria ou reaquecida
            </FieldLabel>
          </Field>
        )}
      />
      <Controller
        name="meals"
        control={control}
        render={({ field }) => (
          <Field>
            <p id="recipe-meals" className="text-sm font-medium">
              Serve para
            </p>
            <ChoiceChips
              labelledBy="recipe-meals"
              options={MEALS}
              value={field.value}
              onChange={field.onChange}
            />
            <FieldDescription>
              Sem marcar nenhuma, ela não entra sozinha no cardápio.
            </FieldDescription>
          </Field>
        )}
      />
      <Controller
        name="notes"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="notes">Observações (opcional)</FieldLabel>
            <Textarea
              {...field}
              id="notes"
              rows={3}
              value={field.value ?? ''}
              onChange={({ target }) => field.onChange(target.value || null)}
              placeholder="Congela bem por 1 mês"
              aria-invalid={fieldState.invalid}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
    </FieldGroup>
  )
}
