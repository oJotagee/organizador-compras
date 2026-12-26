import { shortDate } from '@/lib/expiry'
import { marketLabel } from '@/lib/markets/market'
import { formatMoney } from '@/lib/money'
import type { Offer } from '@/lib/pick-offer'

const SOURCES = { AUTO: '', PASTE: '', MANUAL: ', digitado' }

export function toOfferView({ product, packs, cents, unitCents, isExact, isOld }: Offer) {
  const { id, name, market, pack, checkedAt, source } = product
  const per = pack?.unit === 'UN' ? 'un.' : pack?.unit === 'ML' ? 'L' : 'kg'

  return {
    productId: id,
    name,
    market: marketLabel(market),
    packs,
    cents,
    isExact,
    price: formatMoney(product.cents),
    unitPrice: unitCents ? `${formatMoney(Math.round(unitCents))} por ${per}` : null,
    checked: `${shortDate(checkedAt)}${isOld ? ', antigo' : ''}${SOURCES[source]}`,
  }
}

export type OfferView = ReturnType<typeof toOfferView>
