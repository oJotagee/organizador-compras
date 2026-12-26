'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { unwrap } from '@/lib/action-result'
import { MARKETS } from '@/lib/markets/market'
import { ChoiceChips } from '../../_components/choice-chips'
import { saveManualPrice } from '../_actions/save-manual-price'
import { type ManualPriceInput, manualPriceSchema } from './shopping-schema'

const FIELDS = [
  { name: 'price', label: 'Preço da embalagem', placeholder: '4,99', mode: 'decimal' },
  { name: 'size', label: 'Tamanho (opcional)', placeholder: '500 g', mode: 'text' },
] as const

export function ManualPriceForm({ lineKey, onDone }: { lineKey: string; onDone: () => void }) {
  const form = useForm<ManualPriceInput>({
    resolver: zodResolver(manualPriceSchema),
    defaultValues: { market: 'COFESA', price: '', size: '' },
  })

  const save = useMutation({
    mutationFn: (values: ManualPriceInput) => unwrap(saveManualPrice(lineKey, values)),
    onSuccess: () => {
      toast.success('Preço salvo.')

      onDone()
    },
    onError: (error) => toast.error(error.message),
  })

  return (
    <form method="post" noValidate onSubmit={form.handleSubmit((values) => save.mutate(values))}>
      <FieldGroup>
        <Controller
          name="market"
          control={form.control}
          render={({ field }) => (
            <div>
              <p id="manual-market" className="mb-2 font-medium">
                Mercado
              </p>
              <ChoiceChips
                labelledBy="manual-market"
                options={MARKETS}
                value={[field.value]}
                onChange={(values) => field.onChange(values.at(-1) ?? field.value)}
              />
            </div>
          )}
        />
        {FIELDS.map(({ name, label, placeholder, mode }) => (
          <Controller
            key={name}
            name={name}
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`manual-${name}`}>{label}</FieldLabel>
                <Input
                  {...field}
                  id={`manual-${name}`}
                  inputMode={mode}
                  placeholder={placeholder}
                  autoComplete="off"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        ))}
        <Button type="submit" disabled={save.isPending}>
          {save.isPending ? 'Salvando...' : 'Salvar preço'}
        </Button>
      </FieldGroup>
    </form>
  )
}
