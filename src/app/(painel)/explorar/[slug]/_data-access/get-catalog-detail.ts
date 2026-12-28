import 'server-only'
import {
  CATALOG_PREFIX,
  catalogCredit,
  catalogPhoto,
  getCatalogRecipe,
  toCandidate,
} from '@/lib/catalog'
import { requireUserId } from '@/lib/current-user'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { loadPreferences } from '@/lib/load-preferences'
import { prisma } from '@/lib/prisma'
import { hasAtHome } from '@/lib/similar-ingredients'
import { rejectionsOf } from '@/lib/week'

export async function getCatalogDetail(slug: string) {
  const userId = await requireUserId()
  const recipe = getCatalogRecipe(slug)

  if (!recipe) return null

  const [preferences, book, pantry, saved] = await Promise.all([
    loadPreferences(userId),
    loadIngredientBook(userId),
    prisma.pantryItem.findMany({ where: { userId }, select: { ingredientKey: true } }),
    prisma.recipe.findFirst({
      where: { userId, submissionId: `${CATALOG_PREFIX}${slug}`, inLibrary: true },
      select: { id: true },
    }),
  ])

  const owned = pantry.map(({ ingredientKey }) => ingredientKey)

  return {
    ...recipe,
    photo: catalogPhoto(slug),
    credit: catalogCredit(slug),
    savedId: saved?.id ?? null,
    reasons: preferences ? rejectionsOf(toCandidate(recipe), preferences, book) : [],
    steps: recipe.steps.map((text, index) => ({ id: `${slug}-${index}`, text })),
    ingredients: recipe.ingredients.map(([name, originalText]) => {
      const item = book.find(name)

      return {
        id: `${slug}-${name}`,
        name,
        originalText,
        photo: item?.photo ?? null,
        isOwned: hasAtHome(item?.key ?? null, owned),
      }
    }),
  }
}
