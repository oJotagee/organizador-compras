'use server'

import { revalidatePath } from 'next/cache'

import { planDiscount } from '@/lib/pantry-discount'
import {
  type Preparation,
  type PrepareInput,
  prepareSchema,
  type SavedDiscount,
  savedDiscountsSchema,
} from '@/lib/preparation'
import { prisma } from '@/lib/prisma'
import { isUniqueViolation } from '@/lib/prisma-errors'
import { formatQuantity } from '@/lib/quantity'
import { runAction } from '@/lib/run-action'

const namesOf = (discounts: SavedDiscount[]) => [...new Set(discounts.map(({ name }) => name))]

export async function prepareRecipe(input: PrepareInput) {
  return runAction<Preparation>(async (userId) => {
    const parsed = prepareSchema.safeParse(input)

    if (!parsed.success) return { error: 'Confira as porções e tente de novo.' }

    const { recipeId, servings, submissionId, plannedMealId } = parsed.data

    try {
      const preparation = await prisma.$transaction(async (tx) => {
        const recipe = await tx.recipe.findFirst({
          where: { id: recipeId, userId },
          select: {
            servings: true,
            ingredients: { select: { ingredientKey: true, quantity: true, unit: true } },
          },
        })

        if (!recipe) return null

        if (plannedMealId) {
          const { count } = await tx.plannedMeal.updateMany({
            where: { id: plannedMealId, userId, recipeId },
            data: { updatedAt: new Date() },
          })

          const isOpen =
            count > 0 &&
            (await tx.recipePreparation.count({
              where: { plannedMealId, undoneAt: null, NOT: { submissionId } },
            })) === 0

          if (!isOpen) return 'closed' as const
        }

        const pantry = await tx.pantryItem.findMany({
          where: { userId, quantity: { gt: 0 }, ingredientKey: { not: null } },
        })

        const plan = planDiscount(
          recipe.ingredients.map((row) => ({ ...row, quantity: row.quantity?.toNumber() ?? null })),
          pantry.map((row) => ({ ...row, quantity: row.quantity?.toNumber() ?? null })),
          servings / recipe.servings,
        )

        const discounts = plan.flatMap((discount): SavedDiscount[] => {
          const item = pantry.find(({ id }) => id === discount.itemId)

          if (!item?.unit) return []

          const { name, ingredientKey, unit, quantityText, expiresAt } = item

          return [
            {
              ...discount,
              name,
              ingredientKey,
              unit,
              quantityText,
              expiresAt: expiresAt?.toISOString().slice(0, 10) ?? null,
            },
          ]
        })

        const created = await tx.recipePreparation.create({
          data: { recipeId, userId, submissionId, discounts, plannedMealId },
          select: { id: true },
        })

        for (const { itemId, before, after, unit } of discounts) {
          const where = { id: itemId, userId, quantity: before }

          const { count } = after
            ? await tx.pantryItem.updateMany({
                where,
                data: { quantity: after, quantityText: formatQuantity({ value: after, unit }) },
              })
            : await tx.pantryItem.deleteMany({ where })

          if (!count) throw new Error('Geladeira alterada durante o desconto')
        }

        return { id: created.id, names: namesOf(discounts) }
      })

      if (preparation === 'closed') {
        revalidatePath('/', 'layout')

        return { error: 'Essa refeição já foi preparada ou mudou.' }
      }

      if (!preparation) return { error: 'Essa receita não existe mais.' }

      revalidatePath('/', 'layout')

      return { data: preparation }
    } catch (error) {
      if (!isUniqueViolation(error)) throw error

      const existing = await prisma.recipePreparation.findUniqueOrThrow({
        where: { userId_submissionId: { userId, submissionId } },
        select: { id: true, discounts: true },
      })

      revalidatePath('/', 'layout')

      const names = namesOf(savedDiscountsSchema.parse(existing.discounts))

      return { data: { id: existing.id, names } }
    }
  }, 'Não foi possível atualizar a geladeira. Nada foi descontado.')
}
