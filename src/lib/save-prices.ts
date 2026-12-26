import { Prisma } from '../../generated/prisma/client'
import type { PriceSource } from '../../generated/prisma/enums'
import type { MarketProduct } from './markets/market'
import { prisma } from './prisma'

const BATCH = 500

const isUsable = ({ name, cents, externalId }: MarketProduct) =>
  name.length > 0 && externalId.length > 0 && Number.isInteger(cents) && cents > 0

export async function savePrices(userId: string, found: MarketProduct[], source: PriceSource) {
  const products = [
    ...new Map(
      found.filter(isUsable).map((product) => [`${product.market} ${product.externalId}`, product]),
    ).values(),
  ]

  const checkedAt = new Date()

  for (let start = 0; start < products.length; start += BATCH) {
    const rows = products
      .slice(start, start + BATCH)
      .map(
        ({ market, externalId, name, pack, cents, photoUrl, url, available }) =>
          Prisma.sql`(${crypto.randomUUID()}, ${market}::"Market", ${externalId}, ${name}, ${pack?.value ?? null}::decimal, ${pack?.unit ?? null}::"Unit", ${cents}::int, ${source}::"PriceSource", ${photoUrl}, ${url}, ${available}::boolean, ${checkedAt}::timestamp, ${userId})`,
      )

    await prisma.$executeRaw`
      INSERT INTO "Product" ("id", "market", "externalId", "name", "packValue", "packUnit", "cents", "source", "photoUrl", "url", "available", "checkedAt", "userId")
      VALUES ${Prisma.join(rows)}
      ON CONFLICT ("userId", "market", "externalId") DO UPDATE SET
        "name" = EXCLUDED."name",
        "packValue" = EXCLUDED."packValue",
        "packUnit" = EXCLUDED."packUnit",
        "cents" = EXCLUDED."cents",
        "source" = EXCLUDED."source",
        "photoUrl" = COALESCE(EXCLUDED."photoUrl", "Product"."photoUrl"),
        "url" = COALESCE(EXCLUDED."url", "Product"."url"),
        "available" = EXCLUDED."available",
        "checkedAt" = EXCLUDED."checkedAt"`
  }

  return products.length
}
