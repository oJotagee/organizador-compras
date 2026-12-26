'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'
import { unlinkIngredient } from './ingredient-links'

export async function deleteCustomIngredient(id: string) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Ingrediente inválido.' }

    await prisma.$transaction(async (tx) => {
      await unlinkIngredient(tx, userId, id)
      await tx.customIngredient.deleteMany({ where: { id, userId } })
    })

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível excluir o ingrediente. Tente de novo.')
}
