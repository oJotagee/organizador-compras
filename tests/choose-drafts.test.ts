import { expect, test } from 'bun:test'
import { chooseDrafts, mealBudget } from '@/lib/choose-drafts'
import { createIngredientBook } from '@/lib/ingredients'
import { createShelf } from '@/lib/pick-offer'
import { DEFAULT_PREFERENCES, toPreferences } from '@/lib/preferences'

const book = createIngredientBook([])
const now = new Date('2026-12-25T12:00:00Z')
const preferences = toPreferences({ ...DEFAULT_PREFERENCES, lactoseFree: true })

const shelf = createShelf({
  products: [
    {
      id: 'a',
      market: 'TENDA',
      name: 'Peito de Frango 1kg',
      cents: 2000,
      pack: { value: 1000, unit: 'G' },
      source: 'AUTO',
      photoUrl: null,
      checkedAt: now,
    },
  ],
  choices: new Map(),
  rules: preferences,
  book,
  now,
})

const draft = (title: string, ingredients: [string, string][]) => ({
  title,
  photoQuery: 'dish',
  servings: 2,
  minutes: 30,
  calories: null,
  protein: null,
  carbs: null,
  fat: null,
  lunchbox: true,
  meals: ['DINNER' as const],
  ingredients: ingredients.map(([name, quantity]) => ({ name, quantity })),
  steps: [{ text: 'Cozinhe bem.' }],
})

const stock = [{ name: 'Arroz', ingredientKey: 'arroz', quantity: 1000, unit: 'G' as const }]

const titles = (
  drafts: ReturnType<typeof draft>[],
  maxCents: number | null,
  known: string[] = [],
) =>
  chooseDrafts({
    drafts,
    preferences,
    book,
    knownTitles: known,
    home: { stock, shelf, maxCents },
  }).map(({ input }) => input.title)

const risotto = draft('Panelada de frango', [
  ['Arroz', '200 g'],
  ['Peito de frango', '500 g'],
])

test('o orçamento por refeição divide a semana', () => {
  const weekly = {
    ...preferences,
    weeklyBudget: 28000,
    weekdays: [1, 2],
    meals: ['DINNER' as const],
  }

  expect(mealBudget(weekly)).toBe(14000)
  expect(mealBudget(preferences)).toBeNull()
})

test('só passa o que cabe no orçamento, sem cobrar o que já tem', () => {
  expect(titles([risotto], 1000)).toEqual(['Panelada de frango'])
  expect(titles([risotto], 999)).toEqual([])
  expect(titles([risotto], null)).toEqual(['Panelada de frango'])
})

test('recusa receita que não usa nada de casa, repetida ou com lactose', () => {
  expect(titles([draft('Frango xadrez', [['Peito de frango', '300 g']])], null)).toEqual([])
  expect(titles([risotto], null, ['Panelada de carne'])).toEqual([])
  expect(titles([risotto, { ...risotto, title: 'Panelada de porco' }], null)).toHaveLength(1)

  const creamy = draft('Arroz de forno', [
    ['Arroz', '200 g'],
    ['Requeijão', '100 g'],
  ])

  expect(titles([creamy], null)).toEqual([])
})

test('com intolerância, a compra do leite é a do zero lactose', () => {
  const milk = (id: string, name: string, cents: number) => ({
    id,
    market: 'TENDA' as const,
    name,
    cents,
    pack: { value: 1000, unit: 'ML' as const },
    source: 'AUTO' as const,
    photoUrl: null,
    checkedAt: now,
  })

  const need = {
    itemKey: 'leite',
    name: 'Leite',
    ingredientKey: 'leite',
    quantity: { value: 500, unit: 'ML' as const },
    countsPacks: false,
  }

  const products = [
    milk('a', 'Leite Integral 1L', 499),
    milk('b', 'Leite Semidesnatado Zero Lactose 1L', 629),
  ]

  const pick = (rules: typeof preferences) =>
    createShelf({ products, choices: new Map(), rules, book, now }).pick(need)?.product.id

  expect(pick(preferences)).toBe('b')
  expect(pick({ ...preferences, lactoseFree: false })).toBe('a')
})
