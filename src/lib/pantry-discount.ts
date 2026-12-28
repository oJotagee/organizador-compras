import { formatQuantity, type QuantityUnit } from './quantity'
import { convertBetween, isSimilar } from './similar-ingredients'

type Measured = {
  ingredientKey: string | null
  quantity: number | null
  unit: QuantityUnit | null
}

type StockItem = Measured & { id: string; expiresAt: Date | null }

export type Discount = { itemId: string; before: number; after: number }

const round = (value: number) => Math.round(value * 1000) / 1000

const byExpiry = (a: StockItem, b: StockItem) =>
  (a.expiresAt?.getTime() ?? Number.POSITIVE_INFINITY) <
  (b.expiresAt?.getTime() ?? Number.POSITIVE_INFINITY)
    ? -1
    : 1

export function planDiscount(ingredients: Measured[], pantry: StockItem[], factor: number) {
  const stock = pantry.toSorted(byExpiry)

  const discounts = new Map<string, Discount>()

  for (const { ingredientKey, quantity, unit } of ingredients) {
    if (!ingredientKey || !quantity || !unit) continue

    let missing = quantity * factor

    const usable = [
      ...stock.filter((item) => item.ingredientKey === ingredientKey),
      ...stock.filter((item) => isSimilar(item.ingredientKey, ingredientKey)),
    ]

    for (const item of usable) {
      if (!item.unit || !item.quantity) continue

      const wanted = convertBetween(
        { value: missing, unit },
        item.unit,
        ingredientKey,
        item.ingredientKey,
      )

      if (!wanted?.value) continue

      const available = discounts.get(item.id)?.after ?? item.quantity

      const used = Math.min(available, wanted.value)

      if (used <= 0) continue

      missing *= 1 - used / wanted.value

      discounts.set(item.id, {
        itemId: item.id,
        before: item.quantity,
        after: round(available - used),
      })
    }
  }

  return [...discounts.values()]
}

type Returned = { before: number; after: number; unit: QuantityUnit; quantityText: string | null }

type Stock = Pick<Measured, 'quantity' | 'unit'>

export function restoredStock(
  { before, after, unit, quantityText }: Returned,
  current: Stock | null,
) {
  if (current && (current.unit !== unit || !current.quantity)) return null

  const quantity = round((current?.quantity ?? 0) + before - after)

  return {
    quantity,
    quantityText: quantity === before ? quantityText : formatQuantity({ value: quantity, unit }),
  }
}
