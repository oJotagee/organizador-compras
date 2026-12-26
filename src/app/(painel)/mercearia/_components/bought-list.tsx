'use client'

import { FoodPhoto } from '@/components/food-photo'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/lib/money'
import type { Shopping } from '../_data-access/get-shopping'
import { useUndoBuy } from './use-buy'

export function BoughtList({ items }: { items: Shopping['bought'] }) {
  const undo = useUndoBuy()

  if (!items.length) return null

  return (
    <section className="mt-4">
      <h2 className="text-lg font-semibold tracking-tight">Comprados nos últimos 7 dias</h2>
      <ul>
        {items.map(({ id, name, photo, quantityText, cents }) => (
          <li key={id} className="flex items-center gap-3.5 border-b py-3 last:border-b-0">
            <FoodPhoto name={name} photo={photo} size={44} />
            <span className="min-w-0 flex-1">
              <span className="block font-medium break-words">{name}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">
                {[quantityText, cents === null ? 'sem preço' : formatMoney(cents)]
                  .filter(Boolean)
                  .join(', ')}
              </span>
            </span>
            <Button
              variant="secondary"
              aria-label={`Desfazer ${name}`}
              disabled={undo.isPending}
              onClick={() => undo.mutate(id)}
            >
              Desfazer
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
