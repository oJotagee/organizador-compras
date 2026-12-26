import 'server-only'
import { cache } from 'react'
import { loadIngredientBook } from './custom-ingredients'
import { loadPreferences } from './load-preferences'
import { MARKET_VALUES } from './markets/market'
import { createShelf } from './pick-offer'
import { prisma } from './prisma'

export const loadShelf = cache(async (userId: string) => {
  const [preferences, book] = await Promise.all([
    loadPreferences(userId),
    loadIngredientBook(userId),
  ])

  const [products, choices] = await Promise.all([
    prisma.product.findMany({
      where: {
        userId,
        available: true,
        OR: [{ market: { in: preferences?.markets ?? [...MARKET_VALUES] } }, { source: 'MANUAL' }],
      },
      select: {
        id: true,
        market: true,
        name: true,
        cents: true,
        packValue: true,
        packUnit: true,
        source: true,
        photoUrl: true,
        checkedAt: true,
      },
    }),
    prisma.productChoice.findMany({
      where: { userId },
      select: { itemKey: true, productId: true },
    }),
  ])

  const stored = products.map(({ packValue, packUnit, ...product }) => ({
    ...product,
    pack: packValue && packUnit ? { value: packValue.toNumber(), unit: packUnit } : null,
  }))

  const shelf = createShelf({
    products: stored,
    choices: new Map(choices.map(({ itemKey, productId }) => [itemKey, productId])),
    rules: {
      allergies: preferences?.allergies ?? [],
      lactoseFree: preferences?.lactoseFree ?? false,
      avoid: preferences?.avoid ?? [],
    },
    book,
    now: new Date(),
  })

  return { preferences, book, shelf, products: stored, choices }
})
