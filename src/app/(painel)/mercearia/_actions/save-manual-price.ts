'use server'

import { revalidatePath } from 'next/cache'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { parseMoney } from '@/lib/money'
import { prisma } from '@/lib/prisma'
import { parseQuantity } from '@/lib/quantity'
import { runAction } from '@/lib/run-action'
import { savePrices } from '@/lib/save-prices'
import { type ManualPriceInput, manualPriceSchema } from '../_components/shopping-schema'

export async function saveManualPrice(lineKey: string, input: ManualPriceInput) {
  return runAction(async (userId) => {
    const parsed = manualPriceSchema.safeParse(input)
    const cents = parsed.success ? parseMoney(parsed.data.price) : null

    if (!parsed.success || !cents) return { error: 'Confira os campos e tente de novo.' }

    const { lines } = await loadShoppingList(userId)
    const line = lines.find(({ key }) => key === lineKey)

    if (!line) return { error: 'Esse item não está mais na lista.' }

    const { itemKey, name } = line
    const { market, size } = parsed.data
    const externalId = `manual:${itemKey}`

    await savePrices(
      userId,
      [
        {
          market,
          externalId,
          name,
          cents,
          pack: parseQuantity(size),
          photoUrl: null,
          url: null,
          available: true,
        },
      ],
      'MANUAL',
    )

    const { id: productId } = await prisma.product.findUniqueOrThrow({
      where: { userId_market_externalId: { userId, market, externalId } },
      select: { id: true },
    })

    await prisma.productChoice.upsert({
      where: { userId_itemKey: { userId, itemKey } },
      create: { userId, itemKey, productId },
      update: { productId },
    })

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível salvar o preço. Tente de novo.')
}
