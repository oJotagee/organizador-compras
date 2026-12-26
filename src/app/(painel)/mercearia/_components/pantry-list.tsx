'use client'

import { PlusIcon } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { expiryStatus } from '@/lib/expiry'
import type { CustomIngredient } from '@/lib/ingredients'
import { matchesSearch } from '@/lib/recipe-list'

import { PantryForm } from './pantry-form'
import { PantryItemRow } from './pantry-item-row'
import type { PantryItemView } from './pantry-schema'

type PantryListProps = { items: PantryItemView[]; custom: CustomIngredient[]; today: string }

export function PantryList({ items, custom, today }: PantryListProps) {
  const [search, setSearch] = useState('')

  const [open, setOpen] = useState(false)

  const [editing, setEditing] = useState<PantryItemView | null>(null)

  const visible = items.filter(({ name }) => matchesSearch(name, search))

  const isUrgent = ({ expiresAt }: PantryItemView) =>
    ['expired', 'soon'].includes(expiryStatus(expiresAt, today))

  const groups = [
    { title: 'Vencem em até 3 dias', items: visible.filter(isUrgent) },
    { title: 'Tudo o que você tem', items: visible.filter((item) => !isUrgent(item)) },
  ].filter((group) => group.items.length > 0)

  function openForm(item: PantryItemView | null) {
    setEditing(item)

    setOpen(true)
  }

  const addButton = (
    <Button onClick={() => openForm(null)}>
      <PlusIcon />
      {items.length ? 'Adicionar' : 'Adicionar alimento'}
    </Button>
  )

  return (
    <>
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Geladeira</h1>
        {items.length > 0 && addButton}
      </header>
      {items.length > 0 ? (
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Buscar alimento"
          aria-label="Buscar alimento"
          className="mt-4"
        />
      ) : (
        <Empty className="mt-10">
          <EmptyHeader>
            <EmptyTitle>Sua geladeira está vazia</EmptyTitle>
            <EmptyDescription>
              Anote o que você tem para consultar de qualquer lugar e saber o que usar primeiro.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>{addButton}</EmptyContent>
        </Empty>
      )}
      {items.length > 0 && visible.length === 0 && (
        <p role="status" className="mt-10 text-center text-muted-foreground">
          Nenhum alimento com esse nome.
        </p>
      )}
      {groups.map((group) => (
        <section key={group.title} className="mt-7">
          <header className="mb-1 flex items-baseline justify-between">
            <h2 className="text-lg font-semibold tracking-tight">{group.title}</h2>
            <span className="text-sm text-muted-foreground">{group.items.length}</span>
          </header>
          <ul>
            {group.items.map((item) => (
              <PantryItemRow
                key={item.id}
                item={item}
                today={today}
                onSelect={() => openForm(item)}
              />
            ))}
          </ul>
        </section>
      ))}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? 'Editar alimento' : 'Adicionar alimento'}</DialogTitle>
            <DialogDescription>
              Escreva a quantidade como preferir: 500 g, 2 un ou meia garrafa.
            </DialogDescription>
          </DialogHeader>
          <PantryForm
            key={editing?.id ?? 'new'}
            item={editing}
            custom={custom}
            onDone={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  )
}
