'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { formatQuantity } from '@/lib/quantity'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'
import { stockWithout } from '@/lib/undo-purchase'

export async function undoBuy(id: string) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Compra inválida.' }

    await prisma.$transaction(async (tx) => {
      const item = await tx.shoppingItem.findFirst({ where: { id, userId } })

      if (!item?.boughtAt) return

      const { count } = item.isExtra
        ? await tx.shoppingItem.updateMany({
            where: { id, userId, boughtAt: { not: null } },
            data: {
              boughtAt: null,
              boughtQuantity: null,
              boughtUnit: null,
              cents: null,
              pantryItemId: null,
            },
          })
        : await tx.shoppingItem.deleteMany({ where: { id, userId, boughtAt: { not: null } } })

      if (!count || !item.pantryItemId) return

      const where = { id: item.pantryItemId, userId }

      const current = await tx.pantryItem.findFirst({
        where,
        select: { quantity: true, unit: true },
      })

      if (!current) return

      const left = stockWithout(
        { quantity: current.quantity?.toNumber() ?? null, unit: current.unit },
        { quantity: item.boughtQuantity?.toNumber() ?? null, unit: item.boughtUnit },
      )

      if (left === 'keep') return

      if (left === 'delete') {
        await tx.pantryItem.deleteMany({ where })

        return
      }

      await tx.pantryItem.updateMany({
        where,
        data: { quantity: left.value, quantityText: formatQuantity(left) },
      })
    })

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível desfazer. Confira a geladeira.')
}
