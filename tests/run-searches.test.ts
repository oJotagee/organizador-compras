import { expect, test } from 'bun:test'
import { ImportError } from '@/lib/import/safe-fetch'
import type { MarketProduct } from '@/lib/markets/market'
import { runSearches } from '@/lib/run-searches'

const rice: MarketProduct = {
  market: 'TENDA',
  externalId: '1',
  name: 'Arroz',
  cents: 409,
  pack: null,
  photoUrl: null,
  url: null,
  available: true,
}

const search = (label: string, run: () => Promise<MarketProduct[]>) => ({
  market: 'TENDA' as const,
  itemKey: label,
  label,
  run,
})

const ok = (label: string) => search(label, async () => [rice])

const fail = (label: string, error: Error = new ImportError('timeout')) =>
  search(label, async () => {
    throw error
  })

async function run(...searches: ReturnType<typeof search>[]) {
  const saved: string[] = []

  const outcome = await runSearches(
    searches,
    async ({ label }, products) => {
      saved.push(label)

      return products.length
    },
    async () => {},
  )

  return { ...outcome, saved }
}

test('uma falha não impede as outras consultas nem grava nada por ela', async () => {
  expect(await run(ok('a'), fail('b'), ok('c'))).toEqual({
    count: 2,
    failures: ['Falhou em b'],
    saved: ['a', 'c'],
  })
})

test('para na hora se o site recusar', async () => {
  const refused = new ImportError('unavailable', 429)

  expect(await run(ok('a'), fail('b', refused), ok('c'))).toEqual({
    count: 1,
    failures: ['O site recusou a consulta'],
    saved: ['a'],
  })
})

test('para depois de 3 falhas seguidas', async () => {
  const { failures, saved } = await run(fail('a'), fail('b'), fail('c'), ok('d'))

  expect(failures).toHaveLength(4)
  expect(saved).toEqual([])
})
