import 'server-only'

import { requireUserId } from '@/lib/current-user'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { prisma } from '@/lib/prisma'

import type { PantryItemView } from '../_components/pantry-schema'

export async function getPantryItems(): Promise<PantryItemView[]> {
  const userId = await requireUserId()

  const book = await loadIngredientBook(userId)

  const items = await prisma.pantryItem.findMany({
    where: { userId },
    orderBy: [{ expiresAt: { sort: 'asc', nulls: 'last' } }, { name: 'asc' }],
    select: { id: true, name: true, ingredientKey: true, quantityText: true, expiresAt: true },
  })

  return items.map(({ ingredientKey, quantityText, expiresAt, ...item }) => ({
    ...item,
    photo: book.get(ingredientKey)?.photo ?? null,
    quantityText: quantityText ?? '',
    expiresAt: expiresAt?.toISOString().slice(0, 10) ?? null,
  }))
}
