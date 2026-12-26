import Form from 'next/form'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { formatMoney } from '@/lib/money'
import type { Shopping } from '../_data-access/get-shopping'
import { groceryHref } from './grocery-href'

type BudgetFormProps = { value: string; market: string; budget: Shopping['budget'] }

export function BudgetForm({ value, market, budget }: BudgetFormProps) {
  const isInvalid = value !== '' && !budget

  const rows = budget && [
    { label: 'Cabe no valor', cents: budget.fits },
    { label: 'Fica para depois', cents: budget.later },
    ...(budget.spentToday > 0 ? [{ label: 'Já comprado hoje', cents: budget.spentToday }] : []),
  ]

  return (
    <section aria-label="Comprar por valor" className="rounded-2xl bg-card p-5">
      <Form action="/mercearia" scroll={false}>
        {market && <input type="hidden" name="mercado" value={market} />}
        <Field data-invalid={isInvalid}>
          <FieldLabel htmlFor="budget">Quanto quero gastar</FieldLabel>
          <div className="flex gap-2">
            <Input
              key={value}
              id="budget"
              name="valor"
              inputMode="decimal"
              autoComplete="off"
              maxLength={20}
              placeholder="R$ 150"
              defaultValue={value}
              aria-invalid={isInvalid}
              aria-describedby={isInvalid ? 'budget-error' : undefined}
              className="min-w-0 flex-1 bg-background"
            />
            <Button type="submit">Separar</Button>
          </div>
          {isInvalid && <FieldError id="budget-error">Informe um valor, como 150,00</FieldError>}
        </Field>
      </Form>
      {rows && (
        <div role="status">
          <ul className="mt-4 text-sm">
            {rows.map(({ label, cents }) => (
              <li key={label} className="flex justify-between py-0.5">
                <span>{label}</span>
                <span className="tabular-nums">{formatMoney(cents)}</span>
              </li>
            ))}
          </ul>
          {budget.fits === 0 && budget.later > 0 && (
            <p className="mt-2 text-sm">Nenhum item com preço cabe nesse valor.</p>
          )}
        </div>
      )}
      {value && (
        <Link
          href={groceryHref({ market })}
          scroll={false}
          className="mt-2 inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-3"
        >
          Ver a lista inteira
        </Link>
      )}
    </section>
  )
}
