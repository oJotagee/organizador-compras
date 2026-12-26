'use server'

import { revalidatePath } from 'next/cache'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { toPantryData } from '@/lib/pantry-data'
import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'
import { type PantryInput, pantrySchema } from '../_components/pantry-schema'

export async function updatePantryItem(id: string, input: PantryInput) {
  return runAction(async (userId) => {
    const parsed = pantrySchema.safeParse(input)

    if (!parsed.success || !isRecordId(id)) return { error: 'Confira os campos e tente de novo.' }

    const { count } = await prisma.pantryItem.updateMany({
      where: { id, userId },
      data: toPantryData(parsed.data, await loadIngredientBook(userId)),
    })

    revalidatePath('/', 'layout')

    return count ? {} : { error: 'Esse alimento já saiu da geladeira.' }
  }, 'Não foi possível salvar o alimento. Tente de novo.')
}
