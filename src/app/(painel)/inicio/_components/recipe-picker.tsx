'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FoodPhoto } from '@/components/food-photo'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { type Meal, mealLabel } from '@/lib/meals'
import { matchesSearch } from '@/lib/recipe-list'
import { PlanWarning } from '../../_components/plan-warning'
import { usePlanMeal } from '../../_components/use-plan-meal'
import type { LibraryRecipe } from '../_data-access/get-week'

type RecipePickerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  date: string
  meal: Meal
  recipes: LibraryRecipe[]
}

export function RecipePicker({ open, onOpenChange, date, meal, recipes }: RecipePickerProps) {
  const [search, setSearch] = useState('')
  const planner = usePlanMeal(() => onOpenChange(false))
  const found = recipes.filter(({ title }) => matchesSearch(title, search))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Escolher receita</DialogTitle>
          <DialogDescription>{mealLabel(meal)}, entre as suas receitas salvas.</DialogDescription>
        </DialogHeader>
        {planner.reasons.length > 0 ? (
          <PlanWarning planner={planner} />
        ) : recipes.length ? (
          <div>
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar receita"
              aria-label="Buscar receita"
            />
            <ul className="mt-2">
              {found.map(({ id, title, photoUrl }) => (
                <li key={id} className="border-b last:border-b-0">
                  <button
                    type="button"
                    disabled={planner.isPending}
                    onClick={() => planner.plan({ recipeId: id, date, meal })}
                    className="flex w-full items-center gap-3 rounded-xl py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50"
                  >
                    <FoodPhoto
                      name={title}
                      photo={photoUrl}
                      size={52}
                      className="rounded-xl bg-card object-cover"
                    />
                    <span className="min-w-0 flex-1 font-medium break-words">{title}</span>
                  </button>
                </li>
              ))}
            </ul>
            {!found.length && (
              <p role="status" className="py-6 text-center text-muted-foreground">
                Nenhuma receita com esse nome.
              </p>
            )}
          </div>
        ) : (
          <p className="text-muted-foreground">
            Você ainda não salvou receitas.{' '}
            <Link href="/explorar" className="text-foreground underline underline-offset-3">
              Ver em Explorar
            </Link>
          </p>
        )}
      </DialogContent>
    </Dialog>
  )
}
