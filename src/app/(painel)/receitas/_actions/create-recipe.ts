'use server'

import { revalidatePath } from 'next/cache'

import { loadIngredientBook } from '@/lib/custom-ingredients'
import { ownsFolder } from '@/lib/owns-folder'
import { prisma } from '@/lib/prisma'
import { isUniqueViolation } from '@/lib/prisma-errors'
import { runAction } from '@/lib/run-action'
import { toRecipeCreate } from '@/lib/store-recipe'

import { type RecipeInput, recipeSchema } from '../_components/recipe-schema'

export async function createRecipe(input: RecipeInput) {
  return runAction<{ id: string }>(async (userId) => {
    const parsed = recipeSchema.safeParse(input)

    if (!parsed.success) return { error: 'Confira os campos e tente de novo.' }

    const book = await loadIngredientBook(userId)

    if (!(await ownsFolder(userId, parsed.data.folderId)))
      return { error: 'Essa pasta não existe mais.' }

    try {
      const created = await prisma.recipe.create({
        data: toRecipeCreate(userId, parsed.data, book),
        select: { id: true },
      })

      revalidatePath('/receitas')

      return { data: created }
    } catch (error) {
      if (!isUniqueViolation(error)) throw error

      const existing = await prisma.recipe.findUniqueOrThrow({
        where: { userId_submissionId: { userId, submissionId: parsed.data.submissionId } },
        select: { id: true },
      })

      return { data: existing }
    }
  }, 'Não foi possível salvar a receita. Tente de novo.')
}
