'use server'

import { revalidatePath } from 'next/cache'

import { withCurrentPhoto } from '@/lib/catalog'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { ownsFolder } from '@/lib/owns-folder'
import { prisma } from '@/lib/prisma'
import { toRecipeData } from '@/lib/recipe-data'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'

import { type RecipeInput, recipeSchema } from '../_components/recipe-schema'

export async function updateRecipe(id: string, input: RecipeInput) {
  return runAction<{ id: string }>(async (userId) => {
    const parsed = recipeSchema.safeParse(input)

    if (!parsed.success || !isRecordId(id)) return { error: 'Confira os campos e tente de novo.' }

    const book = await loadIngredientBook(userId)
    const { recipe, ingredients, steps } = toRecipeData(parsed.data, book)

    const { submissionId: _, ...data } = recipe

    if (!(await ownsFolder(userId, data.folderId))) return { error: 'Essa pasta não existe mais.' }

    const found = await prisma.$transaction(async (tx) => {
      const stored = await tx.recipe.findFirst({
        where: { id, userId },
        select: { submissionId: true, photoUrl: true, photoCredit: true },
      })

      const current = stored && withCurrentPhoto(stored)

      const photoCredit = current?.photoUrl === data.photoUrl ? current?.photoCredit : null

      const { count } = await tx.recipe.updateMany({
        where: { id, userId },
        data: { ...data, photoCredit, inLibrary: true },
      })

      if (!count) return false

      await tx.recipeIngredient.deleteMany({ where: { recipeId: id } })

      await tx.recipeStep.deleteMany({ where: { recipeId: id } })

      await tx.recipeIngredient.createMany({
        data: ingredients.map((ingredient) => ({ ...ingredient, recipeId: id })),
      })

      await tx.recipeStep.createMany({ data: steps.map((step) => ({ ...step, recipeId: id })) })

      return true
    })

    if (!found) return { error: 'Essa receita não existe mais.' }

    revalidatePath('/receitas', 'layout')

    return { data: { id } }
  }, 'Não foi possível salvar a receita. Tente de novo.')
}
