import type { Quantity, QuantityUnit } from './quantity'

type Stock = { quantity: number | null; unit: QuantityUnit | null }

export function stockWithout(current: Stock, bought: Stock): 'keep' | 'delete' | Quantity {
  if (current.unit !== bought.unit) return 'keep'

  if (!current.quantity || !bought.quantity || !current.unit) {
    return current.quantity === bought.quantity ? 'delete' : 'keep'
  }

  const value = Math.round((current.quantity - bought.quantity) * 1000) / 1000

  return value > 0 ? { value, unit: current.unit } : 'delete'
}
