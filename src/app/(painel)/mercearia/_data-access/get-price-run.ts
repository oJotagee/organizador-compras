import 'server-only'
import { requireUserId } from '@/lib/current-user'
import { loadShelf } from '@/lib/load-shelf'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { MARKETS } from '@/lib/markets/market'
import { PRICE_DAYS } from '@/lib/pick-offer'
import { reportSchema } from '@/lib/price-report'
import { prisma } from '@/lib/prisma'

const DAY_MS = 86_400_000

export async function getLastRun() {
  const userId = await requireUserId()

  const run = await prisma.priceRun.findFirst({
    where: { userId },
    orderBy: { finishedAt: 'desc' },
  })

  if (!run) return null

  return {
    finishedAt: run.finishedAt,
    isLate: Date.now() - run.finishedAt.getTime() > PRICE_DAYS * DAY_MS,
    report: reportSchema.parse(run.report),
  }
}

export async function getCheapest() {
  const userId = await requireUserId()

  const [{ shelf }, { lines }] = await Promise.all([loadShelf(userId), loadShoppingList(userId)])

  return lines.flatMap((line) => {
    const offers = shelf.offersFor(line)

    const prices = MARKETS.flatMap(({ value, label }) => {
      const offer = offers.find(({ product }) => product.market === value)

      return offer ? [{ label, cents: offer.cents }] : []
    }).toSorted((a, b) => a.cents - b.cents)

    return prices.length ? [{ key: line.key, name: line.name, prices }] : []
  })
}
