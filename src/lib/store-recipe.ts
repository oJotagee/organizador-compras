import 'server-only'
import type { RecipeInput } from '@/app/(painel)/receitas/_components/recipe-schema'
import type { Prisma } from '../../generated/prisma/client'
import { CATALOG_PREFIX, catalogPhotoCredit, getCatalogRecipe, toCatalogInput } from './catalog'
import type { IngredientBook } from './ingredients'
import type { CheckedRecipe } from './new-recipe'
import { toRecipeData } from './recipe-data'
import { findPhoto } from './unsplash'

type Extra = { inLibrary?: boolean; photoCredit?: string | null }

export function toRecipeCreate(
  userId: string,
  input: RecipeInput,
  book: IngredientBook,
  extra: Extra = {},
) {
  const { recipe, ingredients, steps } = toRecipeData(input, book)

  return {
    ...recipe,
    ...extra,
    userId,
    ingredients: { create: ingredients },
    steps: { create: steps },
  }
}

export async function ensureCatalogRecipe(
  tx: Prisma.TransactionClient,
  userId: string,
  slug: string,
  book: IngredientBook,
  inLibrary: boolean,
) {
  const catalog = getCatalogRecipe(slug)

  if (!catalog) return null

  const photoCredit = catalogPhotoCredit(slug)
  const submissionId = `${CATALOG_PREFIX}${slug}`

  const where = { userId_submissionId: { userId, submissionId } }
  const create = toRecipeCreate(userId, toCatalogInput(catalog), book, { inLibrary, photoCredit })
  const stored = await tx.recipe.findUnique({ where, select: { inLibrary: true } })

  return tx.recipe.upsert({
    where,
    create,
    update: stored?.inLibrary
      ? {}
      : {
          ...create,
          ingredients: { deleteMany: {}, ...create.ingredients },
          steps: { deleteMany: {}, ...create.steps },
        },
    select: { id: true },
  })
}

export async function withPhoto({ input, photoQuery }: CheckedRecipe, used: Set<string>) {
  const photo = await findPhoto(photoQuery, used)

  return {
    input: { ...input, photoUrl: photo?.url ?? null },
    photoCredit: photo?.credit ?? null,
  }
}
