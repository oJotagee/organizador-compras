import 'server-only'
import { CUSTOM_PREFIX, type CustomIngredient, createIngredientBook } from '@/lib/ingredients'
import type { Prisma } from '../../../../generated/prisma/client'

export async function linkIngredient(
  tx: Prisma.TransactionClient,
  userId: string,
  ingredient: CustomIngredient,
) {
  const book = createIngredientBook([ingredient])
  const unlinked = { ingredientKey: null }

  const [pantry, recipes] = await Promise.all([
    tx.pantryItem.findMany({ where: { ...unlinked, userId }, select: { id: true, name: true } }),
    tx.recipeIngredient.findMany({
      where: { ...unlinked, recipe: { userId } },
      select: { id: true, name: true },
    }),
  ])

  const matching = (rows: { id: string; name: string }[]) =>
    rows.filter(({ name }) => book.find(name)).map(({ id }) => id)

  const data = { ingredientKey: `${CUSTOM_PREFIX}${ingredient.id}` }

  await tx.pantryItem.updateMany({ where: { id: { in: matching(pantry) } }, data })
  await tx.recipeIngredient.updateMany({ where: { id: { in: matching(recipes) } }, data })
}

export async function unlinkIngredient(tx: Prisma.TransactionClient, userId: string, id: string) {
  const ingredientKey = `${CUSTOM_PREFIX}${id}`

  await tx.pantryItem.updateMany({
    where: { userId, ingredientKey },
    data: { ingredientKey: null },
  })
  await tx.recipeIngredient.updateMany({
    where: { ingredientKey, recipe: { userId } },
    data: { ingredientKey: null },
  })
}
