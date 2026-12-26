import { FoodPhoto } from '@/components/food-photo'
import { expiryLabel, expiryStatus } from '@/lib/expiry'
import { cn } from '@/lib/utils'

import type { PantryItemView } from './pantry-schema'

const TONES = {
  expired: 'font-semibold text-destructive',
  soon: 'font-semibold text-foreground',
  ok: 'text-muted-foreground',
  none: '',
}

type PantryItemRowProps = { item: PantryItemView; today: string; onSelect: () => void }

export function PantryItemRow({ item, today, onSelect }: PantryItemRowProps) {
  return (
    <li className="border-b last:border-b-0">
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full items-center gap-3.5 rounded-xl py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <FoodPhoto name={item.name} photo={item.photo} size={60} />
        <span className="min-w-0 flex-1">
          <span className="block font-medium break-words">{item.name}</span>
          <span className="block text-[0.8125rem] break-words text-muted-foreground">
            {item.quantityText}
          </span>
        </span>
        <span
          className={cn('shrink-0 text-[0.8125rem]', TONES[expiryStatus(item.expiresAt, today)])}
        >
          {expiryLabel(item.expiresAt, today)}
        </span>
      </button>
    </li>
  )
}
