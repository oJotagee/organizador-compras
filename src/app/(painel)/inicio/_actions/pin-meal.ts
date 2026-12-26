'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'

export async function pinMeal(id: string, pinned: boolean) {
  return runAction(async (userId) => {
    if (!isRecordId(id) || typeof pinned !== 'boolean') return { error: 'Refeição inválida.' }

    const { count } = await prisma.plannedMeal.updateMany({
      where: { id, userId },
      data: { pinned },
    })

    revalidatePath('/inicio')

    return count ? {} : { error: 'Essa refeição não está mais no cardápio.' }
  }, 'Não foi possível fixar a refeição. Tente de novo.')
}
