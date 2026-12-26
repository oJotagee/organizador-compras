import { allergensInText, blockedAllergens, mentions, type Rules } from './allergens'
import { convert } from './convert'
import type { IngredientBook } from './ingredients'
import type { Market } from './markets/market'
import { catalogKeyOfProduct, matchesName } from './match-product'
import type { Quantity } from './quantity'
import type { Need } from './shopping-need'

export type StoredProduct = {
  id: string
  market: Market
  name: string
  cents: number
  pack: Quantity | null
  source: 'AUTO' | 'PASTE' | 'MANUAL'
  photoUrl: string | null
  checkedAt: Date
}

export type Offer = {
  product: StoredProduct
  packs: number
  cents: number
  unitCents: number | null
  isExact: boolean
  isOld: boolean
}

type Wanted = Pick<Need, 'itemKey' | 'name' | 'ingredientKey' | 'quantity' | 'countsPacks'>

const DAY_MS = 86_400_000

export const PRICE_DAYS = 8

const isOld = (date: Date, now: Date) => now.getTime() - date.getTime() > PRICE_DAYS * DAY_MS

export function toOffer(need: Wanted, product: StoredProduct, now: Date): Offer {
  const { quantity, ingredientKey, countsPacks } = need
  const { pack, cents } = product

  const size = quantity && pack ? convert(pack, quantity.unit, ingredientKey) : null

  const packs =
    quantity && size
      ? Math.ceil(quantity.value / size.value - 0.001)
      : quantity && countsPacks
        ? Math.ceil(quantity.value)
        : 1

  return {
    product,
    packs: Math.max(packs, 1),
    cents: Math.max(packs, 1) * cents,
    unitCents: pack ? cents / (pack.unit === 'UN' ? pack.value : pack.value / 1000) : null,
    isExact: !quantity || size !== null || countsPacks,
    isOld: isOld(product.checkedAt, now),
  }
}

const byCost = (a: Offer, b: Offer) =>
  Number(b.isExact) - Number(a.isExact) ||
  a.cents - b.cents ||
  (a.unitCents ?? Number.POSITIVE_INFINITY) - (b.unitCents ?? Number.POSITIVE_INFINITY) ||
  a.product.id.localeCompare(b.product.id)

type ShelfInput = {
  products: StoredProduct[]
  choices: Map<string, string>
  rules: Rules
  book: IngredientBook
  now: Date
}

export type Shelf = {
  offersFor: (need: Wanted) => Offer[]
  pick: (need: Wanted) => Offer | null
}

export function createShelf({ products, choices, rules, book, now }: ShelfInput): Shelf {
  const byCatalogKey = Map.groupBy(products, ({ name }) => catalogKeyOfProduct(name))
  const byId = new Map(products.map((product) => [product.id, product]))

  const isSafe = ({ name }: StoredProduct) => {
    return (
      !blockedAllergens(name, allergensInText(name), rules).length &&
      !rules.avoid.some((term) => mentions(name, term))
    )
  }

  const matching = ({ name, ingredientKey }: Wanted) => {
    const isCatalog = ingredientKey !== null && !book.get(ingredientKey)?.isCustom

    if (ingredientKey === 'bife') {
      const steaks = (byCatalogKey.get('carne') ?? []).filter(({ name }) =>
        /\bbifes?\b/i.test(name),
      )

      return [...(byCatalogKey.get('bife') ?? []), ...steaks]
    }

    if (ingredientKey === 'peixe') {
      return [...(byCatalogKey.get('peixe') ?? []), ...(byCatalogKey.get('tilapia') ?? [])]
    }

    return isCatalog
      ? (byCatalogKey.get(ingredientKey) ?? [])
      : products.filter((product) => matchesName(product.name, name))
  }

  const offersFor = (need: Wanted) =>
    matching(need)
      .filter(isSafe)
      .map((product) => toOffer(need, product, now))
      .toSorted(byCost)

  return {
    offersFor,
    pick(need) {
      const chosen = byId.get(choices.get(need.itemKey) ?? '')

      return chosen ? toOffer(need, chosen, now) : (offersFor(need)[0] ?? null)
    },
  }
}

export function leftoverCovers(line: Wanted & { offer: Offer | null }, need: Wanted) {
  if (!need.quantity) return true

  const bought = purchasedQuantity(line, line.offer)
  const unit = need.quantity.unit
  const total = bought && convert(bought, unit, need.ingredientKey)
  const used = line.quantity && convert(line.quantity, unit, need.ingredientKey)

  return total !== null && total.value - (used?.value ?? 0) >= need.quantity.value
}

export function purchasedQuantity(need: Wanted, offer: Offer | null): Quantity | null {
  if (!offer) return need.quantity

  const { pack } = offer.product
  const { quantity, ingredientKey, countsPacks } = need
  const fits = quantity && pack ? convert(pack, quantity.unit, ingredientKey) !== null : false

  if (pack && (fits || !quantity)) return { value: pack.value * offer.packs, unit: pack.unit }

  return countsPacks ? { value: offer.packs, unit: 'UN' } : quantity
}
