'use client'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { CustomIngredient } from '@/lib/ingredients'
import { IngredientForm } from './ingredient-form'

type IngredientDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  name?: string
  ingredient?: CustomIngredient
}

export function IngredientDialog(props: IngredientDialogProps) {
  const { open, onOpenChange, name, ingredient } = props

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{ingredient ? 'Editar ingrediente' : 'Criar ingrediente'}</DialogTitle>
          <DialogDescription>
            Ele passa a valer na geladeira e nas receitas que usam esse nome.
          </DialogDescription>
        </DialogHeader>
        <IngredientForm name={name} ingredient={ingredient} onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
