'use client'

import { useMutation } from '@tanstack/react-query'
import { PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { ConfirmDelete } from '@/components/confirm-delete'
import { FoodPhoto } from '@/components/food-photo'
import { Button } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'
import { unwrap } from '@/lib/action-result'
import { ALLERGENS } from '@/lib/allergens'
import type { CustomIngredient } from '@/lib/ingredients'
import { deleteCustomIngredient } from '../../../_actions/delete-custom-ingredient'
import { IngredientDialog } from '../../../_components/ingredient-dialog'

function containsLabel({ contains, containsChecked }: CustomIngredient) {
  if (!containsChecked) return 'Falta informar o que contém'
  if (!contains.length) return 'Sem alergênicos marcados'

  const labels = ALLERGENS.filter(({ value }) => contains.includes(value))

  return `Contém ${labels.map(({ label }) => label.toLowerCase()).join(', ')}`
}

export function CustomIngredientList({ ingredients }: { ingredients: CustomIngredient[] }) {
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<CustomIngredient>()

  const remove = useMutation({
    mutationFn: (id: string) => unwrap(deleteCustomIngredient(id)),
    onSuccess: () => toast.success('Ingrediente excluído.'),
    onError: (error) => toast.error(error.message),
  })

  function openForm(ingredient?: CustomIngredient) {
    setEditing(ingredient)
    setOpen(true)
  }

  const createButton = (
    <Button onClick={() => openForm()}>
      <PlusIcon />
      Criar ingrediente
    </Button>
  )

  return (
    <div className="max-w-2xl">
      {ingredients.length ? (
        createButton
      ) : (
        <Empty className="mt-4">
          <EmptyHeader>
            <EmptyTitle>Nenhum ingrediente criado</EmptyTitle>
            <EmptyDescription>
              Os alimentos comuns já vêm prontos. Crie aqui o que faltar, como um molho ou doce de
              uma marca específica.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>{createButton}</EmptyContent>
        </Empty>
      )}
      <ul className="mt-5">
        {ingredients.map((ingredient) => (
          <li key={ingredient.id} className="flex flex-wrap items-center gap-3 border-b py-3">
            <FoodPhoto
              name={ingredient.name}
              photo={ingredient.photoUrl}
              size={52}
              className="rounded-xl object-cover"
            />
            <span className="min-w-32 flex-1">
              <span className="block font-medium break-words">{ingredient.name}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">
                {containsLabel(ingredient)}
              </span>
            </span>
            <Button
              variant="secondary"
              size="icon"
              aria-label={`Editar ${ingredient.name}`}
              onClick={() => openForm(ingredient)}
            >
              <PencilIcon />
            </Button>
            <ConfirmDelete
              title={`Excluir ${ingredient.name}?`}
              description="Alimentos e receitas com esse nome continuam salvos, sem a foto e sem a informação do que contém."
              isPending={remove.isPending}
              onConfirm={() => remove.mutate(ingredient.id)}
            >
              <Trash2Icon />
              Excluir
            </ConfirmDelete>
          </li>
        ))}
      </ul>
      <IngredientDialog
        key={editing?.id ?? 'new'}
        open={open}
        onOpenChange={setOpen}
        ingredient={editing}
      />
    </div>
  )
}
