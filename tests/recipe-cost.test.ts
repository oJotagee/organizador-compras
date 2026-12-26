import { expect, test } from 'bun:test'
import { createIngredientBook } from '@/lib/ingredients'
import { createShelf } from '@/lib/pick-offer'
import type { Quantity, QuantityUnit } from '@/lib/quantity'
import { costLabel, listCost, recipeCost } from '@/lib/recipe-cost'
import { shoppingNeed } from '@/lib/shopping-need'

const book = createIngredientBook([])

const now = new Date('2026-12-25T12:00:00Z')

const product = (name: string, cents: number, pack: Quantity | null) => ({
  id: name,
  name,
  cents,
  pack,
  market: 'TENDA' as const,
  source: 'AUTO' as const,
  photoUrl: null,
  checkedAt: now,
})

const shelf = createShelf({
  products: [
    product('Arroz Tipo 1 1kg', 1000, { value: 1000, unit: 'G' }),
    product('Tomate Salada 500g', 600, { value: 500, unit: 'G' }),
    product('Pizza Calabresa 460g', 1500, { value: 460, unit: 'G' }),
  ],
  choices: new Map(),
  rules: { allergies: [], avoid: [] },
  book,
  now,
})

const item = (name: string, quantity: number | null, unit: QuantityUnit | null) => ({
  name,
  ingredientKey: book.find(name)?.key ?? null,
  quantity,
  unit,
})

const cost = (...items: ReturnType<typeof item>[]) => recipeCost(items, 1, shelf, book)

test('o custo é proporcional ao que a receita usa', () => {
  expect(cost(item('arroz', 400, 'G'))).toEqual({ cents: 400, missing: 0 })
  expect(cost(item('arroz', 400, 'G'), item('tomate', 1, 'UN'))).toEqual({ cents: 544, missing: 0 })
  expect(recipeCost([item('arroz', 400, 'G')], 0.5, shelf, book).cents).toBe(200)
})

test('ingrediente sem preço conta como falta, nunca como zero', () => {
  expect(cost(item('arroz', 400, 'G'), item('cenoura', 1, 'UN'))).toEqual({
    cents: 400,
    missing: 1,
  })
  expect(cost(item('pizza', 1, 'UN'))).toEqual({ cents: 0, missing: 1 })
  expect(cost(item('sal', null, null), item('água', 500, 'ML'))).toEqual({ cents: 0, missing: 0 })
})

test('avisa quando o custo está incompleto', () => {
  expect(costLabel({ cents: 400, missing: 0 })).toBe('R$ 4,00')
  expect(costLabel({ cents: 400, missing: 1 })).toBe('a partir de R$ 4,00')
  expect(costLabel({ cents: 0, missing: 2 })).toBeNull()
})

test('o total da lista conta embalagens inteiras, uma vez só', () => {
  const meal = { title: '', factor: 1, ingredients: [item('arroz', 400, 'G')] }
  const base = { drinks: [], pantry: [], book }

  expect(listCost(shoppingNeed({ ...base, meals: [meal] }), shelf).cents).toBe(1000)
  expect(listCost(shoppingNeed({ ...base, meals: [meal, meal] }), shelf).cents).toBe(1000)
  expect(listCost(shoppingNeed({ ...base, meals: [meal, meal, meal] }), shelf).cents).toBe(2000)
})
