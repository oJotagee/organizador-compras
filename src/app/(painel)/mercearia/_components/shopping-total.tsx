import { formatMoney } from '@/lib/money'

type ShoppingTotalProps = {
  total: number
  missing: number
  byMarket: { label: string; cents: number }[]
}

export function ShoppingTotal({ total, missing, byMarket }: ShoppingTotalProps) {
  return (
    <section aria-label="Total da lista" className="rounded-2xl bg-card p-5">
      <p className="text-sm text-muted-foreground">Total estimado</p>
      <p className="text-2xl font-bold tracking-tight text-price tabular-nums">
        {formatMoney(total)}
      </p>
      {byMarket.length > 0 && (
        <ul className="mt-3 text-sm">
          {byMarket.map(({ label, cents }) => (
            <li key={label} className="flex justify-between py-0.5">
              <span>{label}</span>
              <span className="tabular-nums">{formatMoney(cents)}</span>
            </li>
          ))}
        </ul>
      )}
      {missing > 0 && (
        <p className="mt-3 text-sm">
          Total incompleto: {missing} {missing === 1 ? 'item' : 'itens'} sem preço.
        </p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">A loja pode cobrar diferente.</p>
    </section>
  )
}
