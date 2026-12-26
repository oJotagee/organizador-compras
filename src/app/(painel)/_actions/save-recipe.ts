'use server'

import { revalidatePath } from 'next/cache'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'
import { ensureCatalogRecipe } from '@/lib/store-recipe'

const FAILURE = 'Não foi possível salvar a receita. Tente de novo.'

export async function saveCatalogRecipe(slug: string) {
  return runAction<{ id: string }>(async (userId) => {
    const book = await loadIngredientBook(userId)
    const saved = await ensureCatalogRecipe(prisma, userId, String(slug), book, true)

    if (!saved) return { error: 'Essa receita não existe.' }

    revalidatePath('/', 'layout')

    return { data: saved }
  }, FAILURE)
}

export async function saveSuggestedRecipe(id: string) {
  return runAction<{ id: string }>(async (userId) => {
    if (!isRecordId(id)) return { error: 'Receita inválida.' }

    const { count } = await prisma.recipe.updateMany({
      where: { id, userId },
      data: { inLibrary: true },
    })

    revalidatePath('/', 'layout')

    return count ? { data: { id } } : { error: 'Essa receita não existe mais.' }
  }, FAILURE)
}
