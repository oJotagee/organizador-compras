import 'server-only'

import { cache } from 'react'

import { withCurrentPhoto } from '@/lib/catalog'
import { requireUserId } from '@/lib/current-user'
import { loadShelf } from '@/lib/load-shelf'
import { prisma } from '@/lib/prisma'
import { costLabel, recipeCost } from '@/lib/recipe-cost'
import { isRecordId } from '@/lib/record-id'

export const getRecipe = cache(async (id: string) => {
  const userId = await requireUserId()

  if (!isRecordId(id)) return null

  const recipe = await prisma.recipe.findFirst({
    where: { id, userId },
    omit: { userId: true, createdAt: true, updatedAt: true },
    include: {
      ingredients: {
        orderBy: { position: 'asc' },
        select: {
          id: true,
          name: true,
          ingredientKey: true,
          quantity: true,
          unit: true,
          originalText: true,
        },
      },
      steps: { orderBy: { position: 'asc' }, select: { id: true, text: true } },
    },
  })

  if (!recipe) return null

  const { book, shelf } = await loadShelf(userId)
  const keys = recipe.ingredients.flatMap(({ ingredientKey }) => ingredientKey ?? [])

  const pantry = await prisma.pantryItem.findMany({
    where: { userId, ingredientKey: { in: keys } },
    select: { ingredientKey: true },
  })

  const owned = new Set(pantry.map(({ ingredientKey }) => ingredientKey))

  const amounts = recipe.ingredients.map(({ name, ingredientKey, quantity, unit }) => ({
    name,
    ingredientKey,
    quantity: quantity?.toNumber() ?? null,
    unit,
  }))

  return {
    ...withCurrentPhoto(recipe),
    portionCost: costLabel(recipeCost(amounts, 1 / recipe.servings, shelf, book)),
    ingredients: recipe.ingredients.map(
      ({ ingredientKey, quantity: _, unit: __, ...ingredient }) => ({
        ...ingredient,
        photo: book.get(ingredientKey)?.photo ?? null,
        isOwned: ingredientKey !== null && owned.has(ingredientKey),
      }),
    ),
  }
})

export type RecipeDetail = NonNullable<Awaited<ReturnType<typeof getRecipe>>>
