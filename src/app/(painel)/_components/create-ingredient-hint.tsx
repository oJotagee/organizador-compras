'use client'

import { PlusIcon } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { type CustomIngredient, createIngredientBook } from '@/lib/ingredients'
import { IngredientDialog } from './ingredient-dialog'

type CreateIngredientHintProps = { name: string; custom: CustomIngredient[] }

export function CreateIngredientHint({ name, custom }: CreateIngredientHintProps) {
  const [open, setOpen] = useState(false)
  const typed = name.trim()
  const isUnknown = typed.length > 1 && !createIngredientBook(custom).find(typed)

  if (!isUnknown && !open) return null

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        className="h-auto min-h-11 w-fit justify-start px-2 text-left whitespace-normal"
        onClick={() => setOpen(true)}
      >
        <PlusIcon />
        Criar ingrediente "{typed}"
      </Button>
      <IngredientDialog open={open} onOpenChange={setOpen} name={typed} />
    </>
  )
}
