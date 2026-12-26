'use client'

import { useMutation } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { unwrap } from '@/lib/action-result'
import { readCofesa } from '@/lib/markets/cofesa'
import { formatMoney } from '@/lib/money'
import { pasteCofesa } from '../../_actions/paste-cofesa'
import { PASTE_LIMIT } from '../../_components/shopping-schema'

const PREVIEW = 5

export function PasteForm() {
  const [text, setText] = useState('')
  const isTooLong = text.length > PASTE_LIMIT

  const { products, skipped } = useMemo(
    () => (isTooLong ? { products: [], skipped: 0 } : readCofesa(text)),
    [text, isTooLong],
  )

  const save = useMutation({
    mutationFn: () => unwrap(pasteCofesa(text)),
    onSuccess: (count) => {
      toast.success(count === 1 ? '1 preço salvo.' : `${count} preços salvos.`)

      setText('')
    },
    onError: (error) => toast.error(error.message),
  })

  const summary = isTooLong
    ? 'Texto longo demais. Cole um departamento por vez.'
    : `Produtos lidos: ${products.length}. Ignorados: ${skipped}.`

  return (
    <form
      method="post"
      className="grid max-w-2xl gap-4"
      onSubmit={(event) => {
        event.preventDefault()

        save.mutate()
      }}
    >
      <Label htmlFor="cofesa-text">Texto da página</Label>
      <Textarea
        id="cofesa-text"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-48 field-sizing-fixed"
      />
      <div role="status">
        {text.trim() && (
          <>
            <p className="font-medium">{summary}</p>
            <ul className="mt-2 text-sm text-muted-foreground">
              {products.slice(0, PREVIEW).map(({ externalId, name, cents }) => (
                <li key={externalId} className="flex justify-between gap-3 py-0.5">
                  <span className="break-words">{name}</span>
                  <span className="shrink-0 tabular-nums">{formatMoney(cents)}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <Button type="submit" size="lg" disabled={!products.length || save.isPending}>
        {save.isPending ? 'Salvando...' : 'Salvar preços'}
      </Button>
    </form>
  )
}
