import { parseNumber, type Quantity, type QuantityUnit } from './quantity'
import { normalizeText } from './text'

const NUMBER = String.raw`\d+(?:[.,]\d+)*`

const UNITS: Record<string, [QuantityUnit, number]> = {
  kg: ['G', 1000],
  g: ['G', 1],
  gr: ['G', 1],
  ml: ['ML', 1],
  l: ['ML', 1000],
  lt: ['ML', 1000],
  litro: ['ML', 1000],
  litros: ['ML', 1000],
}

const WEIGHT = new RegExp(`(${NUMBER})\\s*(${Object.keys(UNITS).join('|')})\\b`, 'g')
const RANGE = new RegExp(`${NUMBER}\\s*(kg|g)?\\s*(a|ate|-)\\s*${NUMBER}\\s*(kg|g)\\b`)
const MULTIPACK = new RegExp(`(\\d+)\\s*x\\s*(${NUMBER})\\s*(${Object.keys(UNITS).join('|')})\\b`)
const COUNT = /(\d+)\s*(unidades?|unids?|unds?|un)\b/

const toQuantity = (amount: string, name: string, times = 1): Quantity | null => {
  const [unit, factor] = UNITS[name]
  const value = Math.round(parseNumber(amount) * factor * times * 1000) / 1000

  return value > 0 ? { value, unit } : null
}

export const hasWeightRange = (name: string) => RANGE.test(normalizeText(name))

export function parsePackage(name: string): Quantity | null {
  const text = normalizeText(name)

  if (RANGE.test(text)) return null

  const multipack = text.match(MULTIPACK)

  if (multipack) return toQuantity(multipack[2], multipack[3], Number(multipack[1]))

  const [weight] = text.matchAll(WEIGHT)
  const count = text.replace(/\(aprox[^)]*\)/g, '').match(COUNT)

  if (weight) {
    const size = toQuantity(weight[1], weight[2])

    return count && size?.unit === 'ML' ? null : size
  }

  if (count && Number(count[1]) > 0) return { value: Number(count[1]), unit: 'UN' }

  return /\bkg$/.test(text) ? { value: 1000, unit: 'G' } : null
}
