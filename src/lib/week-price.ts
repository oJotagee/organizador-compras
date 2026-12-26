import type { Shelf } from './pick-offer'
import { listCost, recipeCost } from './recipe-cost'
import type { NeedIngredient } from './shopping-need'
import { shoppingNeed } from './shopping-need'

type Portions = { servings: number; ingredients: NeedIngredient[] }

type PriceInput = {
  source: Parameters<typeof shoppingNeed>[0]
  portions: Map<string, Portions>
  people: number
  shelf: Shelf
}

const NO_PRICE_WEIGHT = 3000

export function createWeekPrice({ source, portions, people, shelf }: PriceInput) {
  const offers = new Map<string, ReturnType<Shelf['pick']>>()
  const totals = new Map<string, number>()

  const cachedShelf: Shelf = {
    ...shelf,
    pick(need) {
      const key = JSON.stringify([need.itemKey, need.name, need.quantity, need.countsPacks])

      if (!offers.has(key)) offers.set(key, shelf.pick(need))

      return offers.get(key) ?? null
    },
  }

  const weigh = ({ cents, missing }: { cents: number; missing: number }) =>
    cents + missing * NO_PRICE_WEIGHT

  return {
    add: (ref: string, recipe: Portions) => portions.set(ref, recipe),
    mealCents(ref: string) {
      const recipe = portions.get(ref)

      return recipe
        ? recipeCost(
            recipe.ingredients,
            people / recipe.servings,
            cachedShelf,
            source.book,
            source.pantry,
          ).cents
        : 0
    },
    costOf(refs: string[]) {
      const key = refs.toSorted().join()
      const known = totals.get(key)

      if (known !== undefined) return known

      const meals = refs.flatMap((ref) => {
        const recipe = portions.get(ref)

        return recipe
          ? [{ title: '', factor: people / recipe.servings, ingredients: recipe.ingredients }]
          : []
      })

      const total = weigh(
        listCost(shoppingNeed({ ...source, meals: [...source.meals, ...meals] }), cachedShelf),
      )

      totals.set(key, total)

      return total
    },
  }
}

export type WeekPrice = ReturnType<typeof createWeekPrice>
