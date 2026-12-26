'use client'

import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { type ActionResult, unwrap } from '@/lib/action-result'
import { chooseProduct } from '../_actions/choose-product'
import { findPrices } from '../_actions/find-prices'
import { removeItem } from '../_actions/remove-item'
import type { ShoppingLineView } from '../_data-access/get-shopping'
import { ManualPriceForm } from './manual-price-form'
import { ProductPicker } from './product-picker'
import { useBuy } from './use-buy'

type ItemDialogProps = {
  line: ShoppingLineView
  open: boolean
  onOpenChange: (open: boolean) => void
}

type Change = { run: () => Promise<ActionResult>; done: string }

async function searchAgain(key: string): Promise<ActionResult> {
  const { data, error } = await findPrices(key)

  if (error || !data) return { error }

  return data.failed.length ? { error: `Sem resposta agora: ${data.failed.join(' e ')}.` } : {}
}

export function ItemDialog({ line, open, onOpenChange }: ItemDialogProps) {
  const { key, extraId, name, quantityText, recipes, offer, submissionId } = line
  const [view, setView] = useState<'details' | 'products' | 'price'>('details')
  const buy = useBuy(name)

  function handleOpenChange(next: boolean) {
    if (!next) setView('details')

    onOpenChange(next)
  }

  const change = useMutation({
    mutationFn: ({ run }: Change) => unwrap(run()),
    onSuccess: (_, { done }) => {
      toast.success(done)

      handleOpenChange(false)
    },
    onError: (error) => toast.error(error.message),
  })

  const isPending = change.isPending || buy.isPending
  const choose = (productId: string | null) =>
    change.mutate({
      run: () => chooseProduct({ lineKey: key, productId }),
      done: productId
        ? 'Produto trocado. Vale para as próximas listas.'
        : 'Voltou para o sugerido.',
    })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{name}</DialogTitle>
          <DialogDescription>
            {quantityText}
            {recipes.length > 0 && `. Para: ${recipes.join(', ')}`}
          </DialogDescription>
        </DialogHeader>
        {view === 'products' && (
          <ProductPicker
            lineKey={key}
            currentId={offer?.productId ?? null}
            isPending={isPending}
            onChoose={choose}
          />
        )}
        {view === 'price' && (
          <ManualPriceForm lineKey={key} onDone={() => handleOpenChange(false)} />
        )}
        {view === 'details' && (
          <div className="grid gap-5">
            {offer ? (
              <p className="leading-relaxed">
                <span className="block font-medium break-words">{offer.name}</span>
                <span className="block text-sm text-muted-foreground">
                  {offer.price} cada{offer.unitPrice && `, ${offer.unitPrice}`}. {offer.market},{' '}
                  {offer.checked}
                </span>
              </p>
            ) : (
              <p>Sem preço. Escolha um produto ou digite o valor que você viu.</p>
            )}
            <div className="grid gap-2">
              <Button variant="secondary" disabled={isPending} onClick={() => setView('products')}>
                {offer ? 'Trocar produto' : 'Escolher produto'}
              </Button>
              <Button variant="secondary" disabled={isPending} onClick={() => setView('price')}>
                Digitar preço
              </Button>
              <Button
                variant="secondary"
                disabled={isPending}
                onClick={() =>
                  change.mutate({ run: () => searchAgain(key), done: 'Busca de preço feita.' })
                }
              >
                {change.isPending ? 'Um instante...' : 'Buscar preço de novo'}
              </Button>
              <Button
                variant="secondary"
                disabled={isPending}
                onClick={() =>
                  buy.mutate(
                    { lineKey: key, submissionId, kind: 'HAVE' },
                    { onSuccess: () => handleOpenChange(false) },
                  )
                }
              >
                Já tenho
              </Button>
              {extraId && (
                <Button
                  variant="secondary"
                  disabled={isPending}
                  onClick={() =>
                    change.mutate({ run: () => removeItem(extraId), done: 'Item removido.' })
                  }
                >
                  Remover da lista
                </Button>
              )}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
