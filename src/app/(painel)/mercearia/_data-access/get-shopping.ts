import 'server-only'
import { SECTIONS } from '@/data/ingredient-sections'
import { requireUserId } from '@/lib/current-user'
import { fitBudget } from '@/lib/fit-budget'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { MARKETS } from '@/lib/markets/market'
import { formatQuantity } from '@/lib/quantity'
import { NO_PRICE } from '../_components/market-filter'
import { toOfferView } from '../_components/offer-view'

export async function getShopping(market = '', limit: number | null = null) {
  const userId = await requireUserId()
  const { lines, owned, bought, missing, toBuy, spentToday } = await loadShoppingList(userId)

  const chosen = limit === null ? null : fitBudget(lines, limit - spentToday)

  const fits = lines.reduce(
    (sum, { key, offer }) => sum + (chosen?.has(key) ? (offer?.cents ?? 0) : 0),
    0,
  )

  const shown = lines.filter(
    ({ offer }) => !market || (offer?.product.market ?? NO_PRICE) === market,
  )

  const views = shown.map((line) => ({
    key: line.key,
    extraId: line.extraId,
    name: line.name,
    photo: line.photo,
    section: line.section,
    quantityText:
      line.quantityText ?? (line.quantity ? formatQuantity(line.quantity) : 'Quantidade a gosto'),
    recipes: line.recipes,
    isFish: line.section === 'PEIXES',
    needsCheck: line.isPartial || line.offer?.isExact === false,
    offer: line.offer && toOfferView(line.offer),
    submissionId: crypto.randomUUID(),
  }))

  const sectionsOf = (items: typeof views) =>
    SECTIONS.map(({ value, label }) => ({
      label,
      lines: items.filter(({ section }) => section === value),
    })).filter((section) => section.lines.length > 0)

  return {
    groups: chosen
      ? [
          {
            title: 'Cabe no valor',
            sections: sectionsOf(views.filter(({ key }) => chosen.has(key))),
          },
          {
            title: 'Fica para depois',
            sections: sectionsOf(views.filter(({ key, offer }) => offer && !chosen.has(key))),
          },
          { title: 'Sem preço', sections: sectionsOf(views.filter(({ offer }) => !offer)) },
        ].filter(({ sections }) => sections.length > 0)
      : [{ title: null, sections: sectionsOf(views) }],
    budget: limit === null ? null : { limit, fits, later: toBuy - fits, spentToday },
    bought: bought.map(({ quantity, ...item }) => ({
      ...item,
      quantityText: quantity ? formatQuantity(quantity) : '',
    })),
    owned: owned.map(({ quantity, ...item }) => ({
      ...item,
      quantityText: quantity ? `As receitas pedem ${formatQuantity(quantity)}` : 'A gosto',
    })),
    count: lines.length,
    missing,
    total: toBuy,
    byMarket: MARKETS.map(({ value, label }) => ({
      label,
      cents: lines.reduce(
        (sum, { offer }) => sum + (offer?.product.market === value ? offer.cents : 0),
        0,
      ),
    })).filter(({ cents }) => cents > 0),
  }
}

export type Shopping = Awaited<ReturnType<typeof getShopping>>

export type ShoppingLineView = Shopping['groups'][number]['sections'][number]['lines'][number]
