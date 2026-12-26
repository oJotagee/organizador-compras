'use client'

import type { ReactNode } from 'react'
import { Controller, useFieldArray, useFormContext } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ALLERGENS } from '@/lib/allergens'
import { MARKETS } from '@/lib/markets/market'
import { MEALS } from '@/lib/meals'
import { APPLIANCES, CUISINES, MEATS, type PreferencesInput, WEEKDAYS } from '@/lib/preferences'
import { ChoiceChips } from '../../_components/choice-chips'
import { Stepper } from '../../_components/stepper'

export const TITLE_ID = 'preference-title'

type ChoiceName = 'cuisines' | 'allergies' | 'weekdays' | 'meals' | 'appliances'

const OPTIONS: Record<ChoiceName, readonly { value: string | number; label: string }[]> = {
  cuisines: CUISINES,
  allergies: ALLERGENS,
  weekdays: WEEKDAYS,
  meals: MEALS,
  appliances: APPLIANCES,
}

function ChoiceStep({ name }: { name: ChoiceName }) {
  const { control } = useFormContext<PreferencesInput>()

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <div className="grid gap-3">
          <ChoiceChips
            labelledBy={TITLE_ID}
            options={OPTIONS[name]}
            value={field.value}
            onChange={field.onChange}
          />
          <FieldError errors={[fieldState.error]} />
        </div>
      )}
    />
  )
}

const LACTOSE = [{ value: 'LACTOSE', label: 'Intolerância à lactose' }]

function AllergyStep() {
  const { control } = useFormContext<PreferencesInput>()

  return (
    <div className="grid gap-6">
      <ChoiceStep name="allergies" />
      <Controller
        name="lactoseFree"
        control={control}
        render={({ field }) => (
          <div>
            <p id="lactose-label" className="mb-2 font-medium">
              É só a lactose?
            </p>
            <ChoiceChips
              labelledBy="lactose-label"
              options={LACTOSE}
              value={field.value ? ['LACTOSE'] : []}
              onChange={(value) => field.onChange(value.length > 0)}
            />
            <p className="mt-2 text-sm text-muted-foreground">
              Aceita produtos zero lactose. Para alergia à proteína do leite, marque Leite acima.
            </p>
          </div>
        )}
      />
    </div>
  )
}

function AvoidStep() {
  const { control } = useFormContext<PreferencesInput>()

  return (
    <Controller
      name="avoidText"
      control={control}
      render={({ field, fieldState }) => (
        <div className="grid gap-3">
          <Textarea
            {...field}
            rows={3}
            aria-labelledby={TITLE_ID}
            aria-invalid={fieldState.invalid}
            placeholder="coentro, pimentão, fígado"
          />
          <FieldError errors={[fieldState.error]} />
        </div>
      )}
    />
  )
}

function PeopleStep() {
  const { control } = useFormContext<PreferencesInput>()

  return (
    <Controller
      name="people"
      control={control}
      render={({ field }) => (
        <Stepper label="pessoas" value={field.value} min={1} max={20} onChange={field.onChange} />
      )}
    />
  )
}

function MeatsStep() {
  const { control } = useFormContext<PreferencesInput>()

  return (
    <ul>
      {MEATS.map(({ value, label }) => (
        <li key={value} className="flex items-center justify-between gap-3 border-b py-2">
          <span className="font-medium">{label}</span>
          <Controller
            name={`meats.${value}`}
            control={control}
            render={({ field }) => (
              <Stepper
                label={label.toLowerCase()}
                value={field.value}
                min={0}
                max={14}
                onChange={field.onChange}
              />
            )}
          />
        </li>
      ))}
    </ul>
  )
}

function MarketsStep() {
  const { control } = useFormContext<PreferencesInput>()

  return (
    <div className="grid gap-6">
      <Controller
        name="cep"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="max-w-60">
            <FieldLabel htmlFor="cep">CEP (opcional)</FieldLabel>
            <Input
              {...field}
              id="cep"
              inputMode="numeric"
              autoComplete="postal-code"
              placeholder="00000-000"
              aria-invalid={fieldState.invalid}
            />
            <FieldError errors={[fieldState.error]} />
          </Field>
        )}
      />
      <Controller
        name="markets"
        control={control}
        render={({ field }) => (
          <div>
            <p id="markets-label" className="mb-2 font-medium">
              Mercados com preço
            </p>
            <ChoiceChips
              labelledBy="markets-label"
              options={MARKETS}
              value={field.value}
              onChange={field.onChange}
            />
          </div>
        )}
      />
      <p className="text-sm text-muted-foreground">
        A Fontolan não mostra preços na internet. A lista lembra de passar lá primeiro quando tiver
        peixe.
      </p>
    </div>
  )
}

function BudgetStep() {
  const { control } = useFormContext<PreferencesInput>()

  return (
    <Controller
      name="budgetText"
      control={control}
      render={({ field, fieldState }) => (
        <div className="grid max-w-60 gap-3">
          <Input
            {...field}
            inputMode="decimal"
            autoComplete="off"
            aria-labelledby={TITLE_ID}
            aria-invalid={fieldState.invalid}
            placeholder="R$ 300"
          />
          <FieldError errors={[fieldState.error]} />
        </div>
      )}
    />
  )
}

function DrinksStep() {
  const { control } = useFormContext<PreferencesInput>()
  const { fields, append, remove } = useFieldArray({ control, name: 'drinks' })

  return (
    <div className="grid gap-4">
      {fields.map(({ id }, index) => (
        <div key={id} className="flex flex-wrap items-start gap-2 border-b pb-4">
          <Controller
            name={`drinks.${index}.name`}
            control={control}
            render={({ field, fieldState }) => (
              <div className="grid min-w-44 flex-1 gap-2">
                <Input
                  {...field}
                  autoComplete="off"
                  aria-label={`Bebida ${index + 1}`}
                  aria-invalid={fieldState.invalid}
                  placeholder="Suco de laranja"
                />
                <FieldError errors={[fieldState.error]} />
              </div>
            )}
          />
          <Controller
            name={`drinks.${index}.quantity`}
            control={control}
            render={({ field }) => (
              <Stepper
                label={`unidades da bebida ${index + 1}`}
                value={field.value}
                min={1}
                max={50}
                onChange={field.onChange}
              />
            )}
          />
          <Button type="button" variant="secondary" onClick={() => remove(index)}>
            Remover
          </Button>
        </div>
      ))}
      {fields.length < 20 && (
        <Button
          type="button"
          variant="secondary"
          className="justify-self-start"
          onClick={() => append({ name: '', quantity: 1 })}
        >
          Adicionar bebida
        </Button>
      )}
    </div>
  )
}

type Step = {
  name: keyof PreferencesInput
  title: string
  description: string
  content: ReactNode
}

export const STEPS: Step[] = [
  {
    name: 'cuisines',
    title: 'Que tipo de comida vocês gostam?',
    description: 'Dá preferência a esses estilos. Pode deixar em branco.',
    content: <ChoiceStep name="cuisines" />,
  },
  {
    name: 'allergies',
    title: 'Alguém tem alergia ou intolerância?',
    description: 'O app confere os ingredientes, mas sempre leia os rótulos.',
    content: <AllergyStep />,
  },
  {
    name: 'avoidText',
    title: 'O que vocês evitam ou faz mal?',
    description:
      'Separe por vírgula. Receitas com esses alimentos não entram no cardápio nem nas sugestões.',
    content: <AvoidStep />,
  },
  {
    name: 'people',
    title: 'Para quantas pessoas?',
    description: 'As porções do cardápio seguem esse número.',
    content: <PeopleStep />,
  },
  {
    name: 'weekdays',
    title: 'Em quais dias?',
    description: 'De segunda a sexta, o almoço é sempre uma receita boa para marmita.',
    content: <ChoiceStep name="weekdays" />,
  },
  {
    name: 'meals',
    title: 'Quais refeições?',
    description: 'Só elas entram no cardápio.',
    content: <ChoiceStep name="meals" />,
  },
  {
    name: 'meats',
    title: 'Até quantas vezes por semana?',
    description: 'Deixe em zero o que vocês não comem.',
    content: <MeatsStep />,
  },
  {
    name: 'appliances',
    title: 'O que tem na cozinha?',
    description: 'Além do fogão. Receitas que pedem outro aparelho ficam de fora.',
    content: <ChoiceStep name="appliances" />,
  },
  {
    name: 'cep',
    title: 'Onde vocês compram?',
    description: 'O CEP serve só para saber o que a Swift entrega na sua região.',
    content: <MarketsStep />,
  },
  {
    name: 'budgetText',
    title: 'Quanto querem gastar por semana?',
    description: 'O Início mostra quanto já foi e avisa quando passar. Pode deixar em branco.',
    content: <BudgetStep />,
  },
  {
    name: 'drinks',
    title: 'O que vocês bebem na semana?',
    description: 'Entra na lista toda semana, menos o que já tem em casa.',
    content: <DrinksStep />,
  },
]
