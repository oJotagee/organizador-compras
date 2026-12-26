import { z } from 'zod'
import { hasWeightRange, parsePackage } from '../package-size'
import { fetchJson } from './fetch-json'
import type { MarketProduct } from './market'

const SITE = 'https://www.swift.com.br'

const PHOTOS = 'https://swiftbr.vtexassets.com/arquivos/'

const listSchema = z.object({ products: z.array(z.unknown()) })

const productSchema = z.object({
  productId: z.string().min(1),
  productName: z.string().trim().min(1),
  link: z.string().startsWith('/').nullish(),
  items: z
    .array(
      z.object({
        images: z.array(z.object({ imageUrl: z.string() })).nullish(),
        sellers: z
          .array(
            z.object({
              commertialOffer: z.object({
                Price: z.number().positive(),
                AvailableQuantity: z.number(),
              }),
            }),
          )
          .min(1),
      }),
    )
    .min(1),
})

export function readSwift(json: unknown): MarketProduct[] {
  return listSchema.parse(json).products.flatMap((item): MarketProduct[] => {
    const parsed = productSchema.safeParse(item)

    if (!parsed.success || hasWeightRange(parsed.data.productName)) return []

    const { productId, productName, link, items } = parsed.data
    const { images, sellers } = items[0]
    const photo = images?.[0]?.imageUrl
    const { Price, AvailableQuantity } = sellers[0].commertialOffer

    return [
      {
        market: 'SWIFT',
        externalId: productId,
        name: productName,
        cents: Math.round(Price * 100),
        pack: parsePackage(productName),
        photoUrl: photo?.startsWith(PHOTOS) ? photo : null,
        url: link ? `${SITE}${link}` : null,
        available: AvailableQuantity > 0,
      },
    ]
  })
}

export async function searchSwift(term: string, region: string) {
  const params = new URLSearchParams({ query: term, count: '20', page: '1', locale: 'pt-BR' })
  const path = `/api/io/_v/api/intelligent-search/product_search/region-id/${encodeURIComponent(region)}`

  return readSwift(await fetchJson(`${SITE}${path}?${params}`))
}

const regionsSchema = z.array(
  z.object({ id: z.string().min(1).max(200), sellers: z.array(z.unknown()) }),
)

export function readSwiftRegion(json: unknown): string | null {
  return regionsSchema.parse(json).find(({ sellers }) => sellers.length > 0)?.id ?? null
}

export async function findSwiftRegion(cep: string) {
  const params = new URLSearchParams({ country: 'BRA', postalCode: cep })

  return readSwiftRegion(await fetchJson(`${SITE}/api/checkout/pub/regions?${params}`))
}
