'use server'

import { loadShelf } from '@/lib/load-shelf'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { toOffer } from '@/lib/pick-offer'
import { matchesSearch } from '@/lib/recipe-list'
import { runAction } from '@/lib/run-action'
import { toOfferView } from '../_components/offer-view'
import { type ProductsInput, productsSchema } from '../_components/shopping-schema'

const LIMIT = 30

export async function findProducts(input: ProductsInput) {
  return runAction<ReturnType<typeof toOfferView>[]>(async (userId) => {
    const parsed = productsSchema.safeParse(input)

    if (!parsed.success) return { error: 'Busca inválida.' }

    const { lineKey, search } = parsed.data

    const [{ shelf, products }, { lines }] = await Promise.all([
      loadShelf(userId),
      loadShoppingList(userId),
    ])

    const line = lines.find(({ key }) => key === lineKey)

    if (!line) return { error: 'Esse item não está mais na lista.' }

    const offers = search
      ? products
          .filter(({ name }) => matchesSearch(name, search))
          .map((product) => toOffer(line, product, new Date()))
          .toSorted((a, b) => a.cents - b.cents)
      : shelf.offersFor(line)

    return { data: offers.slice(0, LIMIT).map(toOfferView) }
  }, 'Não foi possível buscar os produtos. Tente de novo.')
}
