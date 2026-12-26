import { GRAMS_PER_ML, GRAMS_PER_UNIT } from '@/data/ingredient-measures'
import type { Quantity, QuantityUnit } from './quantity'

const round = (value: number) => Math.round(value * 1000) / 1000

const gramsPer = (unit: QuantityUnit, key: string | null) => {
  if (unit === 'G') return 1

  if (!key) return null

  return (unit === 'UN' ? GRAMS_PER_UNIT[key] : GRAMS_PER_ML[key]) ?? null
}

export function convert(
  { value, unit }: Quantity,
  to: QuantityUnit,
  key: string | null,
): Quantity | null {
  if (unit === to) return { value, unit }

  const from = gramsPer(unit, key)
  const target = gramsPer(to, key)

  return from && target ? { value: round((value * from) / target), unit: to } : null
}
