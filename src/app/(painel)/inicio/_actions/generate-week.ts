'use server'

import { revalidatePath } from 'next/cache'
import { CATALOG_PREFIX } from '@/lib/catalog'
import { expiringKeys } from '@/lib/expiring-keys'
import { todayInSaoPaulo } from '@/lib/expiry'
import { fillWeek } from '@/lib/fill-week'
import { withGenerationLock } from '@/lib/generation-lock'
import { loadCandidates, refOf } from '@/lib/load-candidates'
import { loadPreferences } from '@/lib/load-preferences'
import { loadShelf } from '@/lib/load-shelf'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { fromDate, NOT_PREPARED, toDate } from '@/lib/planned-meal'
import { prisma } from '@/lib/prisma'
import { loadUsedPhotos } from '@/lib/recipe-photos'
import { runAction } from '@/lib/run-action'
import { ensureCatalogRecipe, toRecipeCreate, withPhoto } from '@/lib/store-recipe'
import { weekFrom } from '@/lib/week'
import { createWeekPrice } from '@/lib/week-price'

type Generated = { filled: number; missing: number }

export async function generateWeek() {
  return runAction<Generated>(async (userId) => {
    const preferences = await loadPreferences(userId)

    if (!preferences) return { error: 'Preencha as preferências primeiro.' }

    return withGenerationLock<Generated>(userId, async () => {
      const today = todayInSaoPaulo(new Date())
      const days = weekFrom(today)
      const inWeek = { userId, date: { gte: toDate(days[0]), lte: toDate(days[6]) } }

      const [{ book, candidates, portions }, pantry, planned, { shelf }, shopping] =
        await Promise.all([
          loadCandidates(userId),
          prisma.pantryItem.findMany({
            where: { userId },
            orderBy: { expiresAt: { sort: 'asc', nulls: 'last' } },
            select: { name: true, ingredientKey: true, expiresAt: true },
          }),
          prisma.plannedMeal.findMany({
            where: inWeek,
            select: {
              id: true,
              date: true,
              meal: true,
              pinned: true,
              preparations: { where: { undoneAt: null }, select: { id: true } },
              recipe: {
                select: { id: true, submissionId: true, sourceType: true, inLibrary: true },
              },
            },
          }),
          loadShelf(userId),
          loadShoppingList(userId),
        ])

      const isKept = ({ pinned, preparations }: (typeof planned)[number]) =>
        pinned || preparations.length > 0

      const keptIds = new Set(planned.filter(isKept).map(({ id }) => id))

      const extrasCents = shopping.lines.reduce(
        (sum, { extraId, offer }) => sum + (extraId ? (offer?.cents ?? 0) : 0),
        0,
      )

      const pricing = preferences.weeklyBudget
        ? {
            ...createWeekPrice({
              source: {
                ...shopping.source,
                meals: shopping.source.meals.filter(({ id }) => keptIds.has(id)),
              },
              portions,
              people: preferences.people,
              shelf,
            }),
            limit: preferences.weeklyBudget - shopping.spent - extrasCents,
          }
        : undefined

      const { slots, missing, created } = await fillWeek({
        days,
        kept: planned
          .filter(isKept)
          .map(({ date, meal, recipe }) => ({ date: fromDate(date), meal, ref: refOf(recipe) })),
        previous: planned.filter((row) => !isKept(row)).map(({ recipe }) => refOf(recipe)),
        expiringKeys: expiringKeys(pantry, today),
        seed: crypto.randomUUID(),
        candidates,
        preferences,
        book,
        pricing,
        pantry: pantry.slice(0, 60).map(({ name }) => name),
      })

      const ids = new Map<string, string>()
      const used = await loadUsedPhotos(userId)

      const saveCreated = created.map(async (recipe) => {
        const { input, photoCredit } = await withPhoto(recipe, used)

        const { id } = await prisma.recipe.create({
          data: toRecipeCreate(userId, input, book, { inLibrary: false, photoCredit }),
          select: { id: true },
        })

        ids.set(input.submissionId, id)
      })

      const slugs = new Set(
        slots
          .filter(({ ref }) => ref.startsWith(CATALOG_PREFIX))
          .map(({ ref }) => ref.slice(CATALOG_PREFIX.length)),
      )

      const saveCatalog = [...slugs].map(async (slug) => {
        const saved = await ensureCatalogRecipe(prisma, userId, slug, book, false)

        if (saved) ids.set(`${CATALOG_PREFIX}${slug}`, saved.id)
      })

      await Promise.all([...saveCreated, ...saveCatalog])

      await prisma.$transaction([
        prisma.plannedMeal.deleteMany({ where: { ...inWeek, ...NOT_PREPARED, pinned: false } }),
        prisma.plannedMeal.createMany({
          data: slots.map(({ date, meal, ref }) => ({
            userId,
            date: toDate(date),
            meal,
            recipeId: ids.get(ref) ?? ref,
            servings: preferences.people,
          })),
          skipDuplicates: true,
        }),
      ])

      revalidatePath('/', 'layout')

      return { data: { filled: slots.length, missing: missing.length } }
    })
  }, 'Não foi possível montar a semana. O cardápio anterior continua igual.')
}
