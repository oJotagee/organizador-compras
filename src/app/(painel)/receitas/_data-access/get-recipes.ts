import 'server-only'

import { withCurrentPhoto } from '@/lib/catalog'
import { requireUserId } from '@/lib/current-user'
import { loadShelf } from '@/lib/load-shelf'
import { prisma } from '@/lib/prisma'
import { costLabel, recipeCost } from '@/lib/recipe-cost'
import { matchesSearch, type RecipeFilters } from '@/lib/recipe-list'

export async function getRecipes({ search = '', folderId, lunchbox }: RecipeFilters) {
  const userId = await requireUserId()

  const [{ shelf, book }, recipes] = await Promise.all([
    loadShelf(userId),
    prisma.recipe.findMany({
      where: { userId, inLibrary: true },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        photoUrl: true,
        submissionId: true,
        sourceType: true,
        sourceUrl: true,
        minutes: true,
        calories: true,
        lunchbox: true,
        folderId: true,
        servings: true,
        ingredients: { select: { name: true, ingredientKey: true, quantity: true, unit: true } },
      },
    }),
  ])

  const items = recipes
    .filter(
      (recipe) =>
        matchesSearch(recipe.title, search) &&
        (!folderId || recipe.folderId === folderId) &&
        (!lunchbox || recipe.lunchbox),
    )
    .map(({ servings, ingredients, ...recipe }) => {
      const amounts = ingredients.map((item) => ({
        ...item,
        quantity: item.quantity?.toNumber() ?? null,
      }))

      return {
        ...withCurrentPhoto(recipe),
        portionCost: costLabel(recipeCost(amounts, 1 / servings, shelf, book)),
      }
    })

  return { items, total: recipes.length }
}

export type RecipeRowData = Awaited<ReturnType<typeof getRecipes>>['items'][number]
