'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'

export async function removeItem(id: string) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Item inválido.' }

    await prisma.shoppingItem.deleteMany({ where: { id, userId, isExtra: true, boughtAt: null } })

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível remover o item. Tente de novo.')
}
