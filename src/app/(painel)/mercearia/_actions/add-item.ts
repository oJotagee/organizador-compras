'use server'

import { revalidatePath } from 'next/cache'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { toPantryData } from '@/lib/pantry-data'
import { prisma } from '@/lib/prisma'
import { runAction } from '@/lib/run-action'
import { type ExtraInput, extraSchema } from '../_components/shopping-schema'

export async function addItem(input: ExtraInput) {
  return runAction(async (userId) => {
    const parsed = extraSchema.safeParse(input)

    if (!parsed.success) return { error: 'Confira os campos e tente de novo.' }

    const book = await loadIngredientBook(userId)
    const { expiresAt: _, ...data } = toPantryData({ ...parsed.data, expiresAt: '' }, book)

    await prisma.shoppingItem.create({
      data: {
        ...data,
        isExtra: true,
        countsPacks: data.unit === 'UN',
        submissionId: crypto.randomUUID(),
        userId,
      },
    })

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível adicionar à lista. Tente de novo.')
}
