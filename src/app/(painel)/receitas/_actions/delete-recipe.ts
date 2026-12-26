'use server'

import { revalidatePath } from 'next/cache'

import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'

export async function deleteRecipe(id: string) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Receita inválida.' }

    await prisma.recipe.deleteMany({ where: { id, userId } })

    revalidatePath('/receitas')

    return {}
  }, 'Não foi possível excluir a receita. Tente de novo.')
}
