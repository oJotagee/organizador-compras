import { z } from 'zod'
import { MARKET_VALUES, type Market } from './markets/market'

const changeSchema = z.object({
  name: z.string(),
  market: z.enum(MARKET_VALUES),
  before: z.number(),
  after: z.number(),
})

const marketSchema = z.object({
  market: z.enum(MARKET_VALUES),
  count: z.number(),
  failures: z.array(z.string()),
})

export const reportSchema = z.object({
  markets: z.array(marketSchema),
  up: z.array(changeSchema),
  down: z.array(changeSchema),
})

export type PriceReport = z.infer<typeof reportSchema>

export type MarketResult = z.infer<typeof marketSchema>

export type PriceSnapshot = { market: Market; externalId: string; name: string; cents: number }

const LIMIT = 0.1

const keyOf = ({ market, externalId }: PriceSnapshot) => `${market} ${externalId}`

export function buildReport(
  before: PriceSnapshot[],
  after: PriceSnapshot[],
  markets: MarketResult[],
): PriceReport {
  const old = new Map(before.map((item) => [keyOf(item), item.cents]))

  const changes = after
    .flatMap((item) => {
      const cents = old.get(keyOf(item))

      return cents
        ? [{ name: item.name, market: item.market, before: cents, after: item.cents }]
        : []
    })
    .map((change) => ({ change, rate: (change.after - change.before) / change.before }))
    .toSorted((a, b) => Math.abs(b.rate) - Math.abs(a.rate))

  return {
    markets,
    up: changes.filter(({ rate }) => rate > LIMIT).map(({ change }) => change),
    down: changes.filter(({ rate }) => rate < -LIMIT).map(({ change }) => change),
  }
}
