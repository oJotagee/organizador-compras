'use server'

import { revalidatePath } from 'next/cache'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { type Market, marketLabel } from '@/lib/markets/market'
import { pause, searchesFor } from '@/lib/markets/search'
import { PRICE_DAYS } from '@/lib/pick-offer'
import { prisma } from '@/lib/prisma'
import { runAction } from '@/lib/run-action'
import { savePrices } from '@/lib/save-prices'

const BATCH = 2

const DAY_MS = 86_400_000

type Found = { remaining: number; failed: string[] }

export async function findPrices(force?: string) {
  return runAction<Found>(async (userId) => {
    const [{ lines, preferences }, row, searched] = await Promise.all([
      loadShoppingList(userId),
      prisma.preferences.findUnique({ where: { userId }, select: { swiftRegion: true } }),
      prisma.priceSearch.findMany({
        where: { userId, searchedAt: { gte: new Date(Date.now() - PRICE_DAYS * DAY_MS) } },
        select: { itemKey: true, market: true },
      }),
    ])

    const done = new Set(searched.map(({ itemKey, market }) => `${market} ${itemKey}`))

    const wanted =
      typeof force === 'string'
        ? lines.filter(({ key }) => key === force)
        : lines.filter(({ offer }) => !offer)

    const unique = [...new Map(wanted.map((line) => [line.itemKey, line])).values()]

    const pending = unique
      .map((line) =>
        searchesFor(line, preferences?.markets ?? [], row?.swiftRegion ?? null).filter(
          ({ market, itemKey }) => force || !done.has(`${market} ${itemKey}`),
        ),
      )
      .filter((searches) => searches.length > 0)

    const failed = new Set<Market>()

    for (const [index, searches] of pending.slice(0, BATCH).entries()) {
      if (index) await pause()

      await Promise.all(
        searches
          .filter(({ market }) => !failed.has(market))
          .map(async ({ market, itemKey, run }) => {
            const products = await run().catch(() => null)

            if (!products) return failed.add(market)

            await savePrices(userId, products, 'AUTO')

            const searchedAt = new Date()

            await prisma.priceSearch.upsert({
              where: { userId_itemKey_market: { userId, itemKey, market } },
              create: { userId, itemKey, market, searchedAt },
              update: { searchedAt },
            })
          }),
      )
    }

    if (pending.length) revalidatePath('/', 'layout')

    return {
      data: {
        remaining: Math.max(pending.length - BATCH, 0),
        failed: [...failed].map(marketLabel),
      },
    }
  }, 'Não foi possível buscar os preços. Tente de novo.')
}
