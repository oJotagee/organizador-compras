import { convert } from './convert'
import type { IngredientBook } from './ingredients'
import { formatMoney } from './money'
import type { Shelf } from './pick-offer'
import { type Need, type NeedIngredient, type StockItem, shoppingNeed } from './shopping-need'

export type Cost = { cents: number; missing: number }

export function recipeCost(
  ingredients: NeedIngredient[],
  factor: number,
  shelf: Shelf,
  book: IngredientBook,
  pantry: StockItem[] = [],
): Cost {
  const needs = shoppingNeed({
    meals: [{ title: '', factor, ingredients }],
    drinks: [],
    pantry,
    book,
  })

  const cost = { cents: 0, missing: 0 }

  for (const need of needs) {
    if (!need.quantity) continue

    const product = shelf.pick(need)?.product
    const pack = product?.pack && convert(product.pack, need.quantity.unit, need.ingredientKey)

    if (!product || !pack || need.isPartial) cost.missing++

    if (product && pack) cost.cents += (product.cents * need.quantity.value) / pack.value
  }

  return { ...cost, cents: Math.round(cost.cents) }
}

export function listCost(needs: Need[], shelf: Shelf): Cost {
  const offers = needs.map((need) => shelf.pick(need))

  return {
    cents: offers.reduce((sum, offer) => sum + (offer?.cents ?? 0), 0),
    missing: offers.filter((offer) => !offer).length,
  }
}

export const costLabel = ({ cents, missing }: Cost) =>
  cents > 0 ? `${missing ? 'a partir de ' : ''}${formatMoney(cents)}` : null
