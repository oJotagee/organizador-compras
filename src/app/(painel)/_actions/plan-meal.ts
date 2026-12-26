'use server'

import { revalidatePath } from 'next/cache'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { todayInSaoPaulo } from '@/lib/expiry'
import { loadPreferences } from '@/lib/load-preferences'
import { NOT_PREPARED, type PlanMealInput, planMealSchema, toDate } from '@/lib/planned-meal'
import { prisma } from '@/lib/prisma'
import { runAction } from '@/lib/run-action'
import { rejectionsOf, weekFrom } from '@/lib/week'

export async function planMeal(input: PlanMealInput) {
  return runAction<{ reasons: string[] }>(async (userId) => {
    const parsed = planMealSchema.safeParse(input)

    if (!parsed.success) return { error: 'Escolha o dia e a refeição.' }

    const { date, meal, recipeId, force } = parsed.data

    if (!weekFrom(todayInSaoPaulo(new Date())).includes(date)) {
      return { error: 'Escolha um dos próximos 7 dias.' }
    }

    const [preferences, book, recipe] = await Promise.all([
      loadPreferences(userId),
      loadIngredientBook(userId),
      prisma.recipe.findFirst({
        where: { id: recipeId, userId },
        select: {
          title: true,
          servings: true,
          ingredients: { select: { name: true } },
          steps: { select: { text: true } },
        },
      }),
    ])

    if (!recipe) return { error: 'Essa receita não existe mais.' }

    if (preferences && !force) {
      const reasons = rejectionsOf(
        {
          title: recipe.title,
          ingredients: recipe.ingredients.map(({ name }) => name),
          steps: recipe.steps.map(({ text }) => text),
        },
        preferences,
        book,
      )

      if (reasons.length) return { data: { reasons } }
    }

    const slot = { userId, date: toDate(date), meal }
    const data = { recipeId, servings: preferences?.people ?? recipe.servings, pinned: true }

    const isSaved = await prisma.$transaction(async (tx) => {
      await tx.plannedMeal.createMany({ data: [{ ...slot, ...data }], skipDuplicates: true })

      const { count } = await tx.plannedMeal.updateMany({
        where: { ...slot, ...NOT_PREPARED },
        data,
      })

      return count > 0
    })

    if (!isSaved) return { error: 'Essa refeição já foi preparada.' }

    revalidatePath('/', 'layout')

    return { data: { reasons: [] } }
  }, 'Não foi possível pôr no cardápio. Tente de novo.')
}
