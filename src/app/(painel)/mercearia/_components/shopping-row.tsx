'use client'

import { CheckIcon } from 'lucide-react'
import { useState } from 'react'
import { FoodPhoto } from '@/components/food-photo'
import { Button } from '@/components/ui/button'
import { formatMoney } from '@/lib/money'
import type { ShoppingLineView } from '../_data-access/get-shopping'
import { ItemDialog } from './item-dialog'
import { useBuy } from './use-buy'

export function ShoppingRow({ line }: { line: ShoppingLineView }) {
  const [isOpen, setIsOpen] = useState(false)
  const { key, name, photo, quantityText, offer, isFish, needsCheck, submissionId } = line
  const buy = useBuy(name)

  return (
    <li className="flex items-center gap-2 border-b" aria-busy={buy.isPending}>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="flex min-w-0 flex-1 items-center gap-3.5 rounded-xl py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <FoodPhoto name={name} photo={photo} size={60} />
        <span className="min-w-0 flex-1">
          <span className="block font-medium break-words">{name}</span>
          <span className="block text-[0.8125rem] text-muted-foreground">
            {quantityText}
            {offer && offer.packs > 1 && `, ${offer.packs} embalagens`}
            {needsCheck && ', confira a quantidade'}
          </span>
          {isFish && (
            <span className="block text-[0.8125rem] font-medium">Veja primeiro na Fontolan</span>
          )}
        </span>
        <span className="shrink-0 text-right text-[0.8125rem] text-muted-foreground">
          {offer ? (
            <>
              <span className="block text-base font-semibold text-price tabular-nums">
                {formatMoney(offer.cents)}
              </span>
              <span className="block">{offer.market}</span>
              <span className="block">{offer.checked}</span>
            </>
          ) : (
            'sem preço'
          )}
        </span>
      </button>
      <Button
        variant="secondary"
        size="icon"
        aria-label={`Comprei ${name}`}
        disabled={buy.isPending || buy.isSuccess}
        onClick={() => buy.mutate({ lineKey: key, submissionId, kind: 'BOUGHT' })}
      >
        <CheckIcon />
      </Button>
      <ItemDialog line={line} open={isOpen} onOpenChange={setIsOpen} />
    </li>
  )
}
