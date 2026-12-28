'use server'

import { revalidatePath } from 'next/cache'
import { CATALOG_PREFIX } from '@/lib/catalog'
import { expiringKeys } from '@/lib/expiring-keys'
import { todayInSaoPaulo } from '@/lib/expiry'
import { loadCandidates, refOf } from '@/lib/load-candidates'
import { loadPreferences } from '@/lib/load-preferences'
import { loadShelf } from '@/lib/load-shelf'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { fromDate, NOT_PREPARED, toDate } from '@/lib/planned-meal'
import { prisma } from '@/lib/prisma'
import { listCost } from '@/lib/recipe-cost'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'
import { shoppingNeed } from '@/lib/shopping-need'
import { ensureCatalogRecipe } from '@/lib/store-recipe'
import { isLeftover, isSameSlot, planWeek, weekFrom } from '@/lib/week'
import { createWeekPrice } from '@/lib/week-price'

export async function swapMeal(id: string, onlyCheaper = false) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Refeição inválida.' }

    const today = todayInSaoPaulo(new Date())
    const days = weekFrom(today)

    const [preferences, { book, candidates, portions }, pantry, planned, { shelf }, { source }] =
      await Promise.all([
        loadPreferences(userId),
        loadCandidates(userId),
        prisma.pantryItem.findMany({
          where: { userId },
          select: { ingredientKey: true, expiresAt: true },
        }),
        prisma.plannedMeal.findMany({
          where: { userId, date: { gte: toDate(days[0]), lte: toDate(days[6]) } },
          select: {
            id: true,
            date: true,
            meal: true,
            servings: true,
            pinned: true,
            preparations: { where: { undoneAt: null }, select: { id: true }, take: 1 },
            recipe: { select: { id: true, submissionId: true, sourceType: true, inLibrary: true } },
          },
        }),
        loadShelf(userId),
        loadShoppingList(userId),
      ])

    if (!preferences) return { error: 'Preencha as preferências primeiro.' }

    const current = planned.find((row) => row.id === id)

    if (!current) return { error: 'Essa refeição não está mais no cardápio.' }

    const slotOf = ({ date, meal }: Pick<typeof current, 'date' | 'meal'>) => ({
      date: fromDate(date),
      meal,
    })

    const currentSlot = slotOf(current)
    const currentRef = refOf(current.recipe)

    const swapped = planned.filter((row) => {
      if (row.id === id) return true

      const slot = slotOf(row)

      return (
        !row.pinned &&
        !row.preparations.length &&
        refOf(row.recipe) === currentRef &&
        (isLeftover(slot, currentSlot) || isLeftover(currentSlot, slot))
      )
    })

    const isSwapped = (rowId: string) => swapped.some((row) => row.id === rowId)

    const costOf = (ref: string) => {
      const found = portions.get(ref)

      if (!found) return null

      const others = source.meals.filter((meal) => !isSwapped(meal.id))

      const meals = [
        ...others,
        ...swapped.map(({ servings }) => ({
          title: '',
          factor: servings / found.servings,
          ingredients: found.ingredients,
        })),
      ]

      return listCost(shoppingNeed({ ...source, meals }), shelf)
    }

    const limit = onlyCheaper ? listCost(shoppingNeed(source), shelf) : null

    const isExcluded = (ref: string) => {
      if (ref === currentRef) return true

      if (limit === null) return false

      const cost = costOf(ref)

      return !cost || cost.missing > limit.missing || cost.cents >= limit.cents
    }

    const { slots } = planWeek({
      days,
      open: swapped.map(slotOf),
      kept: planned
        .filter((row) => !isSwapped(row.id))
        .map((row) => ({ ...slotOf(row), ref: refOf(row.recipe) })),
      previous: [],
      expiringKeys: expiringKeys(pantry, today),
      seed: crypto.randomUUID(),
      candidates: candidates.map((candidate) =>
        isExcluded(candidate.ref) ? { ...candidate, meals: [] } : candidate,
      ),
      preferences,
      book,
      budget: {
        ...createWeekPrice({
          source: { ...source, meals: source.meals.filter((meal) => !isSwapped(meal.id)) },
          portions,
          people: preferences.people,
          shelf,
        }),
        limit: Number.POSITIVE_INFINITY,
      },
    })

    const slot = slots.find((item) => isSameSlot(item, currentSlot))

    if (!slot) {
      return {
        error: onlyCheaper
          ? 'Não achei outra que baixe o total da semana.'
          : 'Não achei outra que sirva. Escolha uma das suas receitas.',
      }
    }

    const saved = slot.ref.startsWith(CATALOG_PREFIX)
      ? await ensureCatalogRecipe(
          prisma,
          userId,
          slot.ref.slice(CATALOG_PREFIX.length),
          book,
          false,
        )
      : { id: slot.ref }

    if (!saved) return { error: 'Essa receita não existe mais.' }

    const sameDish = swapped.filter((row) =>
      slots.some((item) => item.ref === slot.ref && isSameSlot(item, slotOf(row))),
    )

    const { count } = await prisma.plannedMeal.updateMany({
      where: { id: { in: sameDish.map((row) => row.id) }, userId, ...NOT_PREPARED },
      data: { recipeId: saved.id, pinned: false },
    })

    revalidatePath('/', 'layout')

    return count ? {} : { error: 'Essa refeição já foi preparada.' }
  }, 'Não foi possível trocar a refeição. Tente de novo.')
}
