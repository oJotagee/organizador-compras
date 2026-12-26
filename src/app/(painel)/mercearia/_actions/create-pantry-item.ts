'use server'

import { revalidatePath } from 'next/cache'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { toPantryData } from '@/lib/pantry-data'
import { prisma } from '@/lib/prisma'
import { runAction } from '@/lib/run-action'
import { type PantryInput, pantrySchema } from '../_components/pantry-schema'

export async function createPantryItem(input: PantryInput) {
  return runAction(async (userId) => {
    const parsed = pantrySchema.safeParse(input)

    if (!parsed.success) return { error: 'Confira os campos e tente de novo.' }

    await prisma.pantryItem.create({
      data: { ...toPantryData(parsed.data, await loadIngredientBook(userId)), userId },
    })

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível adicionar o alimento. Tente de novo.')
}
