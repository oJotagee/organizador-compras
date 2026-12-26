import { expect, test } from 'bun:test'
import { createIngredientBook } from '@/lib/ingredients'
import { createShelf } from '@/lib/pick-offer'
import { DEFAULT_PREFERENCES, toPreferences } from '@/lib/preferences'
import { recipeNeeds } from '@/lib/recipe-needs'
import { createWeekPrice } from '@/lib/week-price'

const book = createIngredientBook([])
const now = new Date('2026-12-26T12:00:00Z')

const shelf = createShelf({
  products: [
    {
      id: 'a',
      market: 'TENDA',
      name: 'Arroz Tipo 1 1kg',
      cents: 500,
      pack: { value: 1000, unit: 'G' },
      source: 'AUTO',
      photoUrl: null,
      checkedAt: now,
    },
  ],
  choices: new Map(),
  rules: toPreferences(DEFAULT_PREFERENCES),
  book,
  now,
})

const portions = (name: string, quantity: string) => ({
  servings: 2,
  ingredients: recipeNeeds([{ name, quantity }], book),
})

const price = createWeekPrice({
  source: { meals: [], drinks: [], pantry: [], book },
  portions: new Map([
    ['arroz', portions('Arroz', '400 g')],
    ['salmao', portions('Salmão', '400 g')],
  ]),
  people: 2,
  shelf,
})

test('a semana soma embalagens inteiras e reaproveita a sobra', () => {
  expect(price.costOf(['arroz'])).toBe(500)
  expect(price.costOf(['arroz', 'arroz'])).toBe(500)
  expect(price.costOf(['arroz', 'arroz', 'arroz'])).toBe(1000)
})

test('prato sem preço nunca parece mais barato', () => {
  expect(price.costOf(['salmao'])).toBeGreaterThan(price.costOf(['arroz']))
})
