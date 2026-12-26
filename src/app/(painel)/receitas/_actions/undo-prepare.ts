'use server'

import { revalidatePath } from 'next/cache'

import { restoredStock } from '@/lib/pantry-discount'
import { savedDiscountsSchema } from '@/lib/preparation'
import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'

export async function undoPrepare(id: string) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Preparo inválido.' }

    const isFound = await prisma.$transaction(async (tx) => {
      const { count } = await tx.recipePreparation.updateMany({
        where: { id, userId, undoneAt: null },
        data: { undoneAt: new Date() },
      })

      const preparation = await tx.recipePreparation.findFirst({ where: { id, userId } })

      if (!preparation || !count) return preparation !== null

      for (const discount of savedDiscountsSchema.parse(preparation.discounts)) {
        const { itemId, before, after, expiresAt, ...item } = discount

        const current = await tx.pantryItem.findFirst({
          where: { id: itemId, userId },
          select: { quantity: true, unit: true },
        })

        const restored = restoredStock(
          discount,
          current && { unit: current.unit, quantity: current.quantity?.toNumber() ?? null },
        )

        if (!restored) continue

        if (current) {
          await tx.pantryItem.update({ where: { id: itemId }, data: restored })

          continue
        }

        await tx.pantryItem.create({
          data: {
            ...item,
            ...restored,
            id: itemId,
            userId,
            expiresAt: expiresAt ? new Date(`${expiresAt}T00:00:00Z`) : null,
          },
        })
      }

      return true
    })

    if (!isFound) return { error: 'Essa receita foi excluída. Ajuste a geladeira à mão.' }

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível desfazer. Confira a geladeira.')
}
