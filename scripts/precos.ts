import { spawn } from 'node:child_process'
import { join } from 'node:path'
import { createInterface } from 'node:readline'
import { z } from 'zod'
import { COFESA_DEPARTMENTS } from '@/data/cofesa-departments'
import { CATALOG } from '@/lib/catalog'
import { createIngredientBook } from '@/lib/ingredients'
import { readCofesa } from '@/lib/markets/cofesa'
import { type Market, type MarketProduct, marketLabel } from '@/lib/markets/market'
import { pause, type SearchItem, searchesFor } from '@/lib/markets/search'
import { drinksSchema } from '@/lib/preferences'
import { buildReport, type MarketResult, type PriceSnapshot } from '@/lib/price-report'
import { prisma } from '@/lib/prisma'
import { runSearches } from '@/lib/run-searches'
import { savePrices } from '@/lib/save-prices'
import { sectionOf } from '@/lib/section'
import { itemKeyOf } from '@/lib/shopping-need'

const isDryRun = process.argv.includes('--simular')

const COFESA_LIMIT_MS = 75 * 60_000

const users = await prisma.user.findMany({ select: { id: true }, take: 2 })

if (users.length !== 1) {
  console.error('Esperava um único usuário no banco. Nada foi feito.')

  process.exit(1)
}

const userId = users[0].id

const names = { select: { name: true } } as const

const [preferences, custom, extras, pantry, recipes, saved] = await Promise.all([
  prisma.preferences.findUnique({
    where: { userId },
    select: { markets: true, swiftRegion: true, drinks: true },
  }),
  prisma.customIngredient.findMany({ where: { userId } }),
  prisma.shoppingItem.findMany({ where: { userId, boughtAt: null }, ...names }),
  prisma.pantryItem.findMany({ where: { userId }, ...names }),
  prisma.recipeIngredient.findMany({ where: { recipe: { userId } }, distinct: ['name'], ...names }),
  prisma.product.findMany({
    where: { userId },
    select: { market: true, externalId: true, name: true, cents: true },
  }),
])

const markets = preferences?.markets ?? []

const book = createIngredientBook(custom)

const items = new Map<string, SearchItem>()

const wanted = [
  ...drinksSchema.parse(preferences?.drinks ?? []).map(({ name }) => name),
  ...[...extras, ...pantry, ...recipes].map(({ name }) => name),
  ...CATALOG.flatMap(({ ingredients }) => ingredients.map(([name]) => name)),
]

for (const name of wanted) {
  const ingredient = book.find(name)
  const ingredientKey = ingredient?.key ?? null
  const itemKey = itemKeyOf(name, ingredientKey)

  if (items.has(itemKey) || ingredientKey === 'agua') continue

  items.set(itemKey, {
    itemKey,
    name: ingredient?.name ?? name,
    ingredientKey,
    section: sectionOf(name, ingredient),
  })
}

const read: PriceSnapshot[] = []

async function store(products: MarketProduct[]) {
  if (!isDryRun) await savePrices(userId, products, 'AUTO')

  read.push(...products)

  return products.length
}

async function searchMarket(market: Market): Promise<MarketResult> {
  const searches = [...items.values()].flatMap((item) =>
    searchesFor(item, [market], preferences?.swiftRegion ?? null),
  )

  if (!searches.length) return { market, count: 0, failures: ['Falta o CEP em Preferências'] }

  const outcome = await runSearches(
    searches,
    async ({ itemKey }, products) => {
      const count = await store(products)

      const searchedAt = new Date()

      if (!isDryRun) {
        await prisma.priceSearch.upsert({
          where: { userId_itemKey_market: { userId, itemKey, market } },
          create: { userId, itemKey, market, searchedAt },
          update: { searchedAt },
        })
      }

      return count
    },
    pause,
  )

  return { market, ...outcome }
}

const pageSchema = z.object({
  slug: z.string(),
  text: z.string().optional(),
  blocked: z.boolean().optional(),
  isComplete: z.boolean().optional(),
})

async function readCofesaMarket(): Promise<MarketResult> {
  const result: MarketResult = { market: 'COFESA', count: 0, failures: [] }
  const pending = new Set(COFESA_DEPARTMENTS)

  const reader = spawn('node', [join(import.meta.dir, 'ler-cofesa.mjs'), ...COFESA_DEPARTMENTS], {
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: COFESA_LIMIT_MS,
  })

  const hasStarted = new Promise<boolean>((resolve) => {
    reader.on('spawn', () => resolve(true))
    reader.on('error', () => resolve(false))
  })

  if (!(await hasStarted)) return { ...result, failures: ['Não consegui abrir o leitor'] }

  for await (const line of createInterface({ input: reader.stdout })) {
    const { slug, text, blocked, isComplete } = pageSchema.parse(JSON.parse(line))

    pending.delete(slug)

    if (blocked) {
      result.failures.push('O site pediu verificação. Parei e mantive os preços')

      return result
    }

    const { products, skipped } = readCofesa(text ?? '')

    if (products.length) result.count += await store(products)
    else result.failures.push(`Nada lido em ${slug}`)

    if (text && !isComplete) result.failures.push(`Parei antes do fim em ${slug}`)

    if (skipped) result.failures.push(`${skipped} preços ilegíveis em ${slug}`)
  }

  if (pending.size) result.failures.push(`Não li: ${[...pending].join(', ')}`)

  return result
}

async function runMarket(market: Market): Promise<MarketResult> {
  const result = await (market === 'COFESA' ? readCofesaMarket() : searchMarket(market)).catch(
    (): MarketResult => ({ market, count: 0, failures: ['Falha inesperada'] }),
  )

  console.log(`${marketLabel(market)}: ${result.count} preços`)

  for (const failure of result.failures) console.log(`  ${failure}`)

  return result
}

console.log(
  `${isDryRun ? 'Simulação, nada será gravado. ' : ''}${items.size} itens para consultar.`,
)

const results = await Promise.all(markets.map(runMarket))

const unique = [
  ...new Map(read.map((item) => [`${item.market} ${item.externalId}`, item])).values(),
]

const report = buildReport(saved, unique, results)

if (!isDryRun) await prisma.priceRun.create({ data: { userId, report } })

console.log(`Subiram mais de 10%: ${report.up.length}. Baixaram: ${report.down.length}.`)

await prisma.$disconnect()

process.exit(results.some(({ count }) => count > 0) ? 0 : 1)
