import { z } from 'zod'
import { parsePackage } from '../package-size'
import { fetchJson } from './fetch-json'
import type { MarketProduct } from './market'

const BRANCH = '137'

const PHOTOS = 'https://d3gdr9n5lqb5z7.cloudfront.net/fotos/'

const listSchema = z.object({ products: z.array(z.unknown()) })

const productSchema = z.object({
  sku: z.string().min(1),
  name: z.string().trim().min(1),
  price: z.number().positive(),
  thumbnail: z.string().nullish(),
  url: z.string().nullish(),
  inventory: z.array(z.object({ branchId: z.string(), totalAvailable: z.number() })).nullish(),
})

export function readTenda(json: unknown): MarketProduct[] {
  return listSchema.parse(json).products.flatMap((item): MarketProduct[] => {
    const parsed = productSchema.safeParse(item)

    if (!parsed.success) return []

    const { sku, name, price, thumbnail, url, inventory } = parsed.data
    const stock = inventory?.find(({ branchId }) => branchId === BRANCH)

    return [
      {
        market: 'TENDA',
        externalId: sku,
        name,
        cents: Math.round(price * 100),
        pack: parsePackage(name),
        photoUrl: thumbnail?.startsWith(PHOTOS) ? thumbnail : null,
        url: url ?? null,
        available: (stock?.totalAvailable ?? 0) > 0,
      },
    ]
  })
}

export const searchTenda = async (term: string) =>
  readTenda(
    await fetchJson(
      `https://api.tendaatacado.com.br/api/public/store/search?query=${encodeURIComponent(term)}`,
    ),
  )
