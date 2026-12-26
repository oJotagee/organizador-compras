'use server'

import { revalidatePath } from 'next/cache'

import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'

export async function deletePantryItem(id: string) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Alimento inválido.' }

    await prisma.pantryItem.deleteMany({ where: { id, userId } })

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível excluir o alimento. Tente de novo.')
}
