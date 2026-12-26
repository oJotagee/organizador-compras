import type { Quantity } from '../quantity'

export const MARKETS = [
  { value: 'TENDA', label: 'Tenda' },
  { value: 'SWIFT', label: 'Swift' },
  { value: 'COFESA', label: 'Cofesa' },
] as const

export type Market = (typeof MARKETS)[number]['value']

export const MARKET_VALUES = MARKETS.map(({ value }) => value) as [Market, ...Market[]]

export const marketLabel = (market: Market) =>
  MARKETS.find(({ value }) => value === market)?.label ?? ''

export type MarketProduct = {
  market: Market
  externalId: string
  name: string
  cents: number
  pack: Quantity | null
  photoUrl: string | null
  url: string | null
  available: boolean
}
