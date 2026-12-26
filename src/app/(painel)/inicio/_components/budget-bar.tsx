import Link from 'next/link'
import { formatMoney } from '@/lib/money'
import type { Budget } from '../_data-access/get-week'

export function BudgetBar({ budget }: { budget: Budget }) {
  const { limit, spent, toBuy, missing } = budget
  const total = spent + toBuy
  const isOver = limit !== null && total > limit

  return (
    <section aria-label="Orçamento da semana" className="mt-6 max-w-2xl rounded-2xl bg-card p-5">
      <dl className="flex flex-wrap justify-between gap-x-6 gap-y-2">
        <div>
          <dt className="text-sm text-muted-foreground">Custo da semana</dt>
          <dd className="text-2xl font-bold tracking-tight tabular-nums">{formatMoney(total)}</dd>
        </div>
        {limit !== null && (
          <div className="text-right">
            <dt className="text-sm text-muted-foreground">Orçamento</dt>
            <dd className="text-2xl font-bold tracking-tight tabular-nums">{formatMoney(limit)}</dd>
          </div>
        )}
      </dl>
      {limit !== null && (
        <progress
          value={Math.min(total, limit)}
          max={limit}
          aria-label="Uso do orçamento"
          className={`mt-3 block h-2 w-full appearance-none overflow-hidden rounded-full bg-accent [&::-webkit-progress-bar]:bg-accent ${
            isOver
              ? '[&::-moz-progress-bar]:bg-destructive [&::-webkit-progress-value]:bg-destructive'
              : '[&::-moz-progress-bar]:bg-price [&::-webkit-progress-value]:bg-price'
          }`}
        />
      )}
      <p className="mt-3 text-sm">
        {limit === null ? (
          <Link href="/preferencias" className="underline underline-offset-3">
            Definir um orçamento
          </Link>
        ) : isOver ? (
          <strong className="font-semibold text-destructive">
            Passou {formatMoney(total - limit)} do orçamento.
          </strong>
        ) : (
          `Sobram ${formatMoney(limit - total)}.`
        )}
        {spent > 0 && ` Já comprado: ${formatMoney(spent)}.`}
        {missing > 0 &&
          ` Total incompleto: ${missing} ${missing === 1 ? 'item' : 'itens'} sem preço.`}
      </p>
    </section>
  )
}
