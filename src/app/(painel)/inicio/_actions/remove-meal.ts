'use server'

import { revalidatePath } from 'next/cache'
import { NOT_PREPARED } from '@/lib/planned-meal'
import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'

export async function removeMeal(id: string) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Refeição inválida.' }

    const { count } = await prisma.plannedMeal.deleteMany({
      where: { id, userId, ...NOT_PREPARED },
    })

    revalidatePath('/', 'layout')

    return count ? {} : { error: 'Essa refeição já foi preparada ou removida.' }
  }, 'Não foi possível remover a refeição. Tente de novo.')
}
