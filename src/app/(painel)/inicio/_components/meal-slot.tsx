'use client'

import { useMutation } from '@tanstack/react-query'
import { EllipsisIcon, PinIcon, PinOffIcon, SearchIcon, Trash2Icon } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { toast } from 'sonner'
import { FoodPhoto } from '@/components/food-photo'
import { Button } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { type ActionResult, unwrap } from '@/lib/action-result'
import { mealLabel } from '@/lib/meals'
import { costLabel } from '@/lib/recipe-cost'
import { undoPrepare } from '../../receitas/_actions/undo-prepare'
import { PrepareButton } from '../../receitas/[id]/_components/prepare-button'
import { pinMeal } from '../_actions/pin-meal'
import { removeMeal } from '../_actions/remove-meal'
import { swapMeal } from '../_actions/swap-meal'
import type { LibraryRecipe, WeekSlot } from '../_data-access/get-week'
import { RecipePicker } from './recipe-picker'

type MealSlotProps = {
  date: string
  slot: WeekSlot
  recipes: LibraryRecipe[]
  submissionId: string
}

type Change = { run: () => Promise<ActionResult>; done: string }

const ITEM = 'h-12 w-full justify-start px-3 font-normal'

export function MealSlot({ date, slot, recipes, submissionId }: MealSlotProps) {
  const { meal, planned } = slot
  const [isPicking, setIsPicking] = useState(false)
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const change = useMutation({
    mutationFn: ({ run }: Change) => unwrap(run()),
    onSuccess: (_, { done }) => toast.success(done),
    onError: (error) => toast.error(error.message),
  })

  function choose(action: () => void) {
    setIsMenuOpen(false)

    action()
  }

  const picker = (
    <RecipePicker
      open={isPicking}
      onOpenChange={setIsPicking}
      date={date}
      meal={meal}
      recipes={recipes}
    />
  )

  if (!planned) {
    return (
      <li className="border-b py-4">
        <h3 className="text-sm font-medium text-muted-foreground">{mealLabel(meal)}</h3>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
          <p>Sem receita</p>
          <Button variant="secondary" onClick={() => setIsPicking(true)}>
            Escolher receita
          </Button>
        </div>
        {picker}
      </li>
    )
  }

  const { id, recipe, pinned, servings, preparationId, reasons, isLeftover, feedsLunch } = planned
  const cost = costLabel(planned.cost)

  return (
    <li className="border-b py-4" aria-busy={change.isPending}>
      <Link
        href={`/receitas/${recipe.id}`}
        className="flex items-center gap-4 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <FoodPhoto
          name={recipe.title}
          photo={recipe.photoUrl}
          size={96}
          className="rounded-2xl bg-card object-cover"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-muted-foreground">
            {mealLabel(meal)}
            {pinned && ', fixada'}
          </span>
          <span className="mt-0.5 line-clamp-2 text-lg leading-snug font-semibold break-words">
            {recipe.title}
          </span>
          <span className="mt-1 block text-[0.8125rem] text-muted-foreground">
            {recipe.minutes && !isLeftover ? `${recipe.minutes} min, ` : ''}
            {servings} {servings === 1 ? 'porção' : 'porções'}
            {cost && `, ${cost}`}
          </span>
          {(isLeftover || feedsLunch) && (
            <span className="mt-1 block text-[0.8125rem]">
              {isLeftover
                ? 'Marmita do jantar de ontem, já pronta.'
                : 'Cozinhe o dobro: é a marmita de amanhã.'}
            </span>
          )}
          {reasons.length > 0 && (
            <span className="mt-1 block text-[0.8125rem] text-destructive">
              {reasons.join('. ')}
            </span>
          )}
        </span>
      </Link>
      {preparationId ? (
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="font-medium">Preparada</p>
          <Button
            variant="secondary"
            disabled={change.isPending}
            onClick={() =>
              change.mutate({
                run: async () => ({ error: (await undoPrepare(preparationId)).error }),
                done: 'Os alimentos voltaram para a geladeira.',
              })
            }
          >
            Desfazer
          </Button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <PrepareButton
            size="default"
            recipeId={recipe.id}
            servings={servings}
            submissionId={submissionId}
            plannedMealId={id}
          />
          <Button
            variant="secondary"
            disabled={change.isPending}
            onClick={() => change.mutate({ run: () => swapMeal(id), done: 'Refeição trocada.' })}
          >
            {change.isPending ? 'Um instante...' : 'Trocar'}
          </Button>
          <Popover open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <PopoverTrigger
              render={
                <Button
                  variant="secondary"
                  size="icon"
                  aria-label={`Mais opções de ${recipe.title}`}
                  disabled={change.isPending}
                />
              }
            >
              <EllipsisIcon />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-60 gap-0 p-1.5">
              <Button
                variant="ghost"
                className={ITEM}
                onClick={() => choose(() => setIsPicking(true))}
              >
                <SearchIcon />
                Escolher das minhas
              </Button>
              <Button
                variant="ghost"
                className={ITEM}
                onClick={() =>
                  choose(() =>
                    change.mutate({
                      run: () => pinMeal(id, !pinned),
                      done: pinned ? 'Refeição solta.' : 'Fixada. Gerar de novo não muda ela.',
                    }),
                  )
                }
              >
                {pinned ? <PinOffIcon /> : <PinIcon />}
                {pinned ? 'Soltar' : 'Fixar'}
              </Button>
              <Button
                variant="ghost"
                className={ITEM}
                onClick={() =>
                  choose(() =>
                    change.mutate({ run: () => removeMeal(id), done: 'Refeição removida.' }),
                  )
                }
              >
                <Trash2Icon />
                Remover
              </Button>
            </PopoverContent>
          </Popover>
        </div>
      )}
      {picker}
    </li>
  )
}
