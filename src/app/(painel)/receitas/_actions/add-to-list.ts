'use server'

import { revalidatePath } from 'next/cache'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { todayInSaoPaulo } from '@/lib/expiry'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { leftoverCovers } from '@/lib/pick-offer'
import { toDate } from '@/lib/planned-meal'
import { type PrepareInput, prepareSchema } from '@/lib/preparation'
import { prisma } from '@/lib/prisma'
import { formatQuantity } from '@/lib/quantity'
import { runAction } from '@/lib/run-action'
import { shoppingNeed } from '@/lib/shopping-need'

export async function addToList(input: PrepareInput) {
  return runAction<number>(async (userId) => {
    const parsed = prepareSchema.safeParse(input)

    if (!parsed.success) return { error: 'Confira as porções e tente de novo.' }

    const { recipeId, servings, submissionId } = parsed.data
    const select = { name: true, ingredientKey: true, quantity: true, unit: true } as const

    const [book, recipe, pantry, { lines }] = await Promise.all([
      loadIngredientBook(userId),
      prisma.recipe.findFirst({
        where: { id: recipeId, userId },
        select: { title: true, servings: true, ingredients: { select } },
      }),
      prisma.pantryItem.findMany({
        where: {
          userId,
          OR: [{ expiresAt: null }, { expiresAt: { gte: toDate(todayInSaoPaulo(new Date())) } }],
        },
        select,
      }),
      loadShoppingList(userId),
    ])

    if (!recipe) return { error: 'Essa receita não existe mais.' }

    const measured = (row: (typeof pantry)[number]) => ({
      ...row,
      quantity: row.quantity?.toNumber() ?? null,
    })

    const needs = shoppingNeed({
      meals: [
        {
          title: recipe.title,
          factor: servings / recipe.servings,
          ingredients: recipe.ingredients.map(measured),
        },
      ],
      drinks: [],
      pantry: pantry.map(measured),
      book,
    }).filter(
      (need) => !lines.some((line) => line.itemKey === need.itemKey && leftoverCovers(line, need)),
    )

    await prisma.shoppingItem.createMany({
      data: needs.map(({ name, ingredientKey, quantity }, index) => ({
        name,
        ingredientKey,
        quantity: quantity?.value ?? null,
        unit: quantity?.unit ?? null,
        quantityText: quantity && formatQuantity(quantity),
        isExtra: true,
        submissionId: `${submissionId}:${index}`,
        userId,
      })),
      skipDuplicates: true,
    })

    revalidatePath('/', 'layout')

    return { data: needs.length }
  }, 'Não foi possível pôr na lista. Tente de novo.')
}
