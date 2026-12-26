'use server'

import { revalidatePath } from 'next/cache'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { purchasedQuantity } from '@/lib/pick-offer'
import { prisma } from '@/lib/prisma'
import { isUniqueViolation } from '@/lib/prisma-errors'
import { formatQuantity } from '@/lib/quantity'
import { runAction } from '@/lib/run-action'
import { type BuyInput, buySchema } from '../_components/shopping-schema'

export async function buyItem(input: BuyInput) {
  return runAction<{ id: string }>(async (userId) => {
    const parsed = buySchema.safeParse(input)

    if (!parsed.success) return { error: 'Confira o item e tente de novo.' }

    const { lineKey, submissionId, kind } = parsed.data

    const saved = () =>
      prisma.shoppingItem.findUnique({
        where: { userId_submissionId: { userId, submissionId } },
        select: { id: true },
      })

    const { lines } = await loadShoppingList(userId)
    const line = lines.find(({ key }) => key === lineKey)

    if (!line) {
      const existing = await saved()

      revalidatePath('/', 'layout')

      return existing ? { data: existing } : { error: 'Esse item não está mais na lista.' }
    }

    const { name, ingredientKey, extraId } = line
    const offer = kind === 'BOUGHT' ? line.offer : null
    const amount = kind === 'BOUGHT' ? purchasedQuantity(line, offer) : line.quantity

    const purchase = {
      boughtAt: new Date(),
      boughtQuantity: amount?.value ?? null,
      boughtUnit: amount?.unit ?? null,
      cents: offer?.cents ?? null,
    }

    try {
      const id = await prisma.$transaction(async (tx) => {
        let itemId = extraId

        if (extraId) {
          const { count } = await tx.shoppingItem.updateMany({
            where: { id: extraId, userId, boughtAt: null },
            data: purchase,
          })

          if (!count) return extraId
        } else {
          const created = await tx.shoppingItem.create({
            data: { ...purchase, name, ingredientKey, isExtra: false, submissionId, userId },
            select: { id: true },
          })

          itemId = created.id
        }

        const pantryItem = await tx.pantryItem.create({
          data: {
            name,
            ingredientKey,
            quantity: amount?.value ?? null,
            unit: amount?.unit ?? null,
            quantityText: amount ? formatQuantity(amount) : line.quantityText,
            userId,
          },
          select: { id: true },
        })

        const id = itemId ?? ''

        await tx.shoppingItem.update({ where: { id }, data: { pantryItemId: pantryItem.id } })

        return id
      })

      revalidatePath('/', 'layout')

      return { data: { id } }
    } catch (error) {
      const existing = isUniqueViolation(error) ? await saved() : null

      if (!existing) throw error

      return { data: existing }
    }
  }, 'Não foi possível marcar o item. A geladeira não mudou.')
}
