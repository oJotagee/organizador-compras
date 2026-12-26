'use client'

import { useQuery } from '@tanstack/react-query'
import { type FormEvent, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { unwrap } from '@/lib/action-result'
import { formatMoney } from '@/lib/money'
import { findProducts } from '../_actions/find-products'

type ProductPickerProps = {
  lineKey: string
  currentId: string | null
  isPending: boolean
  onChoose: (productId: string | null) => void
}

export function ProductPicker({ lineKey, currentId, isPending, onChoose }: ProductPickerProps) {
  const [search, setSearch] = useState('')

  const products = useQuery({
    queryKey: ['products', lineKey, search],
    queryFn: () => unwrap(findProducts({ lineKey, search })),
    gcTime: 0,
    retry: false,
  })

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    setSearch(new FormData(event.currentTarget).get('search')?.toString() ?? '')
  }

  return (
    <div className="grid gap-4">
      <form method="post" onSubmit={handleSearch} className="flex gap-2">
        <Input
          name="search"
          type="search"
          maxLength={80}
          placeholder="Outro nome"
          aria-label="Buscar produto por nome"
        />
        <Button type="submit" variant="secondary">
          Buscar
        </Button>
      </form>
      {products.isPending && (
        <div role="status" aria-label="Carregando produtos" className="grid gap-3">
          <Skeleton className="h-14" />
          <Skeleton className="h-14" />
        </div>
      )}
      {products.isError && (
        <p role="alert" className="text-destructive">
          {products.error.message}
        </p>
      )}
      {products.data?.length === 0 && (
        <p role="status">
          Nenhum produto com preço salvo. Tente outro nome ou digite o valor que você viu.
        </p>
      )}
      <ul>
        {products.data?.map((product) => (
          <li key={product.productId} className="border-b last:border-b-0">
            <button
              type="button"
              disabled={isPending}
              aria-current={product.productId === currentId || undefined}
              onClick={() => onChoose(product.productId)}
              className="flex w-full items-start justify-between gap-3 rounded-xl py-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
            >
              <span className="min-w-0">
                <span className="block font-medium break-words">{product.name}</span>
                <span className="block text-[0.8125rem] text-muted-foreground">
                  {product.market}, {product.checked}
                  {product.productId === currentId && ', na sua lista'}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-semibold text-price tabular-nums">
                  {formatMoney(product.cents)}
                </span>
                <span className="block text-[0.8125rem] text-muted-foreground">
                  {product.packs > 1 ? `${product.packs} x ${product.price}` : product.unitPrice}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Button variant="secondary" disabled={isPending} onClick={() => onChoose(null)}>
        Voltar para o sugerido
      </Button>
    </div>
  )
}
