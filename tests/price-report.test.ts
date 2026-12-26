import { expect, test } from 'bun:test'
import { buildReport } from '@/lib/price-report'

const price = (externalId: string, cents: number) => ({
  market: 'TENDA' as const,
  externalId,
  name: externalId,
  cents,
})

test('mostra só o que variou mais de 10%', () => {
  const before = [
    price('sobe', 1000),
    price('desce', 1000),
    price('igual', 1000),
    price('dez', 1000),
  ]
  const after = [price('sobe', 1101), price('desce', 800), price('igual', 1050), price('dez', 1100)]
  const report = buildReport(before, after, [])

  expect(report.up.map(({ name }) => name)).toEqual(['sobe'])
  expect(report.down).toEqual([{ name: 'desce', market: 'TENDA', before: 1000, after: 800 }])
})

test('produto novo e produto que não foi lido não contam como variação', () => {
  const report = buildReport([price('antigo', 1000)], [price('novo', 5000)], [])

  expect(report).toEqual({ markets: [], up: [], down: [] })
})

test('guarda o motivo de cada falha', () => {
  const markets = [{ market: 'COFESA' as const, count: 0, failures: ['Bloqueado'] }]

  expect(buildReport([], [], markets).markets).toEqual(markets)
})
