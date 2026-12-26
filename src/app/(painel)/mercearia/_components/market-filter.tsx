import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { MARKETS } from '@/lib/markets/market'
import { groceryHref } from './grocery-href'

export const NO_PRICE = 'SEM_PRECO'

const OPTIONS = [{ value: '', label: 'Todos' }, ...MARKETS, { value: NO_PRICE, label: 'Sem preço' }]

export function MarketFilter({ current, budget }: { current: string; budget: string }) {
  return (
    <nav aria-label="Filtrar por mercado" className="mb-6 flex flex-wrap gap-2">
      {OPTIONS.map(({ value, label }) => (
        <Link
          key={value}
          href={groceryHref({ market: value, value: budget })}
          aria-current={value === current ? 'true' : undefined}
          className={buttonVariants({ variant: value === current ? 'default' : 'secondary' })}
        >
          {label}
        </Link>
      ))}
    </nav>
  )
}
