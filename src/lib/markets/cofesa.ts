import { parseMoney } from '../money'
import { parsePackage } from '../package-size'
import { normalizeText } from '../text'
import type { MarketProduct } from './market'

const PRICE = /^R\$\s*[\d.,]+$/
const PRICE_LIKE = /^R\$/
const UNIT_PRICE = /^R\$.*\/\s*\S+$/
const PER_PACK = /^\/\s*(.+)$/
const DISCOUNT = /^\d+\s*%\s*OFF$/i
const NOT_A_NAME = /^(oferta|\/.*|r\$.*|\d+\s*%.*)$/i

const packOf = (name: string, perPack = '') =>
  parsePackage(name) ?? parsePackage(perPack.replace(/^(?=(kg|un)$)/i, '1 '))

export function readCofesa(text: string): { products: MarketProduct[]; skipped: number } {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  const products = new Map<string, MarketProduct>()
  let skipped = 0

  for (const [index, line] of lines.entries()) {
    if (!PRICE_LIKE.test(line) || UNIT_PRICE.test(line)) continue

    const before = UNIT_PRICE.test(lines[index - 1] ?? '') ? index - 2 : index - 1
    const name = lines[before] ?? ''

    if (DISCOUNT.test(name)) continue

    const cents = PRICE.test(line) ? parseMoney(line) : null

    if (!cents || !name || NOT_A_NAME.test(name) || name.length > 160) {
      skipped++

      continue
    }

    const externalId = normalizeText(name).replace(/\s+/g, ' ')

    products.set(externalId, {
      market: 'COFESA',
      externalId,
      name,
      cents,
      pack: packOf(name, lines[index + 1]?.match(PER_PACK)?.[1]),
      photoUrl: null,
      url: null,
      available: true,
    })
  }

  return { products: [...products.values()], skipped }
}
