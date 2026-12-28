import { expect, test } from 'bun:test'

import { planDiscount, restoredStock } from '@/lib/pantry-discount'

const item = (id: string, ingredientKey: string, quantity: number | null, expiresAt?: string) => ({
  id,
  ingredientKey,
  quantity,
  unit: 'G' as const,
  expiresAt: expiresAt ? new Date(expiresAt) : null,
})

const need = (ingredientKey: string | null, quantity: number | null) => ({
  ingredientKey,
  quantity,
  unit: 'G' as const,
})

test('desconta com a proporção das porções', () => {
  expect(planDiscount([need('arroz', 200)], [item('a', 'arroz', 1000)], 1.5)).toEqual([
    { itemId: 'a', before: 1000, after: 700 },
  ])
})

test('usa primeiro o que vence antes e nunca fica negativo', () => {
  const pantry = [
    item('sem-data', 'arroz', 100),
    item('depois', 'arroz', 100, '2026-12-30'),
    item('antes', 'arroz', 100, '2026-12-26'),
  ]

  expect(planDiscount([need('arroz', 150)], pantry, 1)).toEqual([
    { itemId: 'antes', before: 100, after: 0 },
    { itemId: 'depois', before: 100, after: 50 },
  ])

  expect(planDiscount([need('arroz', 900)], pantry, 1).every(({ after }) => after === 0)).toBe(true)
})

test('converte unidade em peso', () => {
  const tomatoes = { ...need('tomate', 2), unit: 'UN' as const }

  expect(planDiscount([tomatoes], [item('a', 'tomate', 1000)], 1)).toEqual([
    { itemId: 'a', before: 1000, after: 760 },
  ])

  const pantry = [item('pouco', 'tomate', 120, '2026-12-26'), item('muito', 'tomate', 1000)]

  expect(planDiscount([tomatoes], pantry, 1)).toEqual([
    { itemId: 'pouco', before: 120, after: 0 },
    { itemId: 'muito', before: 1000, after: 880 },
  ])
})

test('soma ingrediente repetido na receita', () => {
  expect(planDiscount([need('sal', 10), need('sal', 5)], [item('a', 'sal', 100)], 1)).toEqual([
    { itemId: 'a', before: 100, after: 85 },
  ])
})

test('não mexe em nada sem quantidade, ingrediente ou unidade igual', () => {
  const pantry = [item('a', 'arroz', 100), item('b', 'sal', null)]

  expect(planDiscount([need('arroz', null)], pantry, 1)).toEqual([])
  expect(planDiscount([need(null, 10)], pantry, 1)).toEqual([])
  expect(planDiscount([need('sal', 10)], pantry, 1)).toEqual([])
  expect(planDiscount([{ ...need('arroz', 10), unit: 'UN' }], pantry, 1)).toEqual([])
})

test('desfazer devolve só o que este preparo tirou', () => {
  const discount = { before: 500, after: 300, unit: 'G' as const, quantityText: 'meio quilo' }

  expect(restoredStock(discount, { quantity: 300, unit: 'G' })).toEqual({
    quantity: 500,
    quantityText: 'meio quilo',
  })
  expect(restoredStock(discount, { quantity: 100, unit: 'G' })).toEqual({
    quantity: 300,
    quantityText: '300 g',
  })
})

test('desfazer devolve mesmo quando outro preparo já acabou com o alimento', () => {
  const discount = { before: 500, after: 300, unit: 'G' as const, quantityText: '500 g' }

  expect(restoredStock(discount, null)).toEqual({ quantity: 200, quantityText: '200 g' })
})

test('desfazer não mexe em alimento com a medida trocada', () => {
  const discount = { before: 500, after: 300, unit: 'G' as const, quantityText: '500 g' }

  expect(restoredStock(discount, { quantity: 2, unit: 'UN' })).toBeNull()
  expect(restoredStock(discount, { quantity: null, unit: null })).toBeNull()
})

test('desconta do parecido quando o exato não basta', () => {
  const onion = { ...need('cebola', 2), unit: 'UN' as const }
  const pantry = [item('roxa', 'cebola-roxa', 1000), item('branca', 'cebola', 150)]

  expect(planDiscount([onion], pantry, 1)).toEqual([
    { itemId: 'branca', before: 150, after: 0 },
    { itemId: 'roxa', before: 1000, after: 850 },
  ])
})
