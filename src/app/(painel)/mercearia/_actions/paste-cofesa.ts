'use server'

import { revalidatePath } from 'next/cache'
import { readCofesa } from '@/lib/markets/cofesa'
import { runAction } from '@/lib/run-action'
import { savePrices } from '@/lib/save-prices'
import { pasteSchema } from '../_components/shopping-schema'

export async function pasteCofesa(text: string) {
  return runAction<number>(async (userId) => {
    const parsed = pasteSchema.safeParse(text)

    if (!parsed.success) return { error: 'Texto longo demais. Cole um departamento por vez.' }

    const { products } = readCofesa(parsed.data)

    if (!products.length) return { error: 'Não achei preços nesse texto. Nada foi salvo.' }

    const count = await savePrices(userId, products, 'PASTE')

    revalidatePath('/', 'layout')

    return { data: count }
  }, 'Não foi possível salvar os preços. Tente de novo.')
}
