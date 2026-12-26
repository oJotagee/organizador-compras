import Link from 'next/link'

import { FoodPhoto } from '@/components/food-photo'
import { buttonVariants } from '@/components/ui/button'
import type { Shopping } from '../_data-access/get-shopping'

export function OwnedList({ items }: { items: Shopping['owned'] }) {
  if (!items.length) return null

  return (
    <section className="mt-4 mb-7">
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Já tem em casa</h2>

        <Link href="/mercearia/geladeira" className={buttonVariants({ variant: 'secondary' })}>
          Conferir geladeira
        </Link>
      </header>

      <p className="mt-1 text-sm text-muted-foreground">
        As receitas usam, mas a geladeira cobre. Se acabou, apague de lá e o item volta para a
        Lista.
      </p>

      <ul>
        {items.map(({ key, name, photo, quantityText }) => (
          <li key={key} className="flex items-center gap-3.5 border-b py-3 last:border-b-0">
            <FoodPhoto name={name} photo={photo} size={44} />

            <span className="min-w-0 flex-1">
              <span className="block font-medium break-words">{name}</span>

              <span className="block text-[0.8125rem] text-muted-foreground">{quantityText}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
