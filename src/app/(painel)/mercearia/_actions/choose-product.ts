'use server'

import { revalidatePath } from 'next/cache'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { prisma } from '@/lib/prisma'
import { runAction } from '@/lib/run-action'
import { type ChoiceInput, choiceSchema } from '../_components/shopping-schema'

export async function chooseProduct(input: ChoiceInput) {
  return runAction(async (userId) => {
    const parsed = choiceSchema.safeParse(input)

    if (!parsed.success) return { error: 'Escolha inválida.' }

    const { lineKey, productId } = parsed.data
    const { lines } = await loadShoppingList(userId)
    const itemKey = lines.find(({ key }) => key === lineKey)?.itemKey

    if (!itemKey) return { error: 'Esse item não está mais na lista.' }

    if (!productId) {
      await prisma.productChoice.deleteMany({ where: { userId, itemKey } })
    } else {
      const product = await prisma.product.findFirst({
        where: { id: productId, userId },
        select: { id: true },
      })

      if (!product) return { error: 'Esse produto não existe mais.' }

      await prisma.productChoice.upsert({
        where: { userId_itemKey: { userId, itemKey } },
        create: { userId, itemKey, productId },
        update: { productId },
      })
    }

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível trocar o produto. Tente de novo.')
}
