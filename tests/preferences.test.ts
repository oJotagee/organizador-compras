import { expect, test } from 'bun:test'
import { DEFAULT_PREFERENCES, preferencesSchema, toPreferences } from '@/lib/preferences'

const accepts = (change: object) =>
  preferencesSchema.safeParse({ ...DEFAULT_PREFERENCES, ...change }).success

test('limites das preferências', () => {
  expect(accepts({})).toBe(true)
  expect(accepts({ people: 0 })).toBe(false)
  expect(accepts({ people: 20 })).toBe(true)
  expect(accepts({ people: 21 })).toBe(false)
  expect(accepts({ weekdays: [] })).toBe(false)
  expect(accepts({ weekdays: [7] })).toBe(false)
  expect(accepts({ meals: [] })).toBe(false)
  expect(accepts({ allergies: ['LEITE'] })).toBe(false)
  expect(accepts({ meats: { BOI: 15, FRANGO: 0, PORCO: 0, PEIXE: 0 } })).toBe(false)
  expect(accepts({ meats: { BOI: 14, FRANGO: 0, PORCO: 0, PEIXE: 0 } })).toBe(true)
})

test('separa o que evitar por vírgula ou linha, sem repetir', () => {
  const input = { ...DEFAULT_PREFERENCES, avoidText: 'coentro, pimentão\n coentro ;; jiló,' }

  expect(toPreferences(input).avoid).toEqual(['coentro', 'pimentão', 'jiló'])
})

test('CEP, orçamento e bebidas', () => {
  expect(accepts({ cep: '12345-678' })).toBe(true)
  expect(accepts({ cep: '12345678' })).toBe(true)
  expect(accepts({ cep: '1234' })).toBe(false)
  expect(accepts({ budgetText: 'muito' })).toBe(false)
  expect(accepts({ markets: ['FONTOLAN'] })).toBe(false)
  expect(accepts({ drinks: [{ name: 'Suco', quantity: 0 }] })).toBe(false)

  const input = { ...DEFAULT_PREFERENCES, cep: '12345-678', budgetText: '350,50' }

  expect(toPreferences(input)).toMatchObject({ cep: '12345678', weeklyBudget: 35050 })
  expect(toPreferences(DEFAULT_PREFERENCES)).toMatchObject({ cep: null, weeklyBudget: null })
})
