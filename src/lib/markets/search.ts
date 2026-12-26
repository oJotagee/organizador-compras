import type { Section } from '@/data/ingredient-sections'
import type { Market, MarketProduct } from './market'
import { searchSwift } from './swift'
import { searchTenda } from './tenda'

const BETTER_TERMS: Record<string, string> = {
  carne: 'patinho',
  bife: 'contra filé',
  porco: 'lombo suíno',
  peixe: 'filé de tilápia',
  queijo: 'queijo prato',
  macarrao: 'macarrão espaguete',
  feijao: 'feijão carioca',
}

const PAUSE_MS = 1000

export type SearchItem = {
  itemKey: string
  name: string
  ingredientKey: string | null
  section: Section
}

export type Search = {
  market: Market
  itemKey: string
  label: string
  run: () => Promise<MarketProduct[]>
}

export const pause = (ms = PAUSE_MS) => new Promise((resolve) => setTimeout(resolve, ms))

export function searchesFor(item: SearchItem, markets: Market[], swiftRegion: string | null) {
  const { itemKey, name, ingredientKey, section } = item
  const term = BETTER_TERMS[ingredientKey ?? ''] ?? name
  const searches: Search[] = []

  if (markets.includes('TENDA')) {
    searches.push({ market: 'TENDA', itemKey, label: name, run: () => searchTenda(term) })
  }

  if (markets.includes('SWIFT') && swiftRegion && ['CARNES', 'PEIXES'].includes(section)) {
    searches.push({
      market: 'SWIFT',
      itemKey,
      label: name,
      run: () => searchSwift(term, swiftRegion),
    })
  }

  return searches
}
