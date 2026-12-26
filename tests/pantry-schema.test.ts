import { expect, test } from 'bun:test'

import { pantrySchema } from '@/app/(painel)/mercearia/_components/pantry-schema'
import { createIngredientBook } from '@/lib/ingredients'
import { toPantryData as convert } from '@/lib/pantry-data'

const toPantryData = (input: typeof base) => convert(input, createIngredientBook([]))

const base = { name: 'Tomates', quantity: '', expiresAt: '' }

test('validade é opcional, mas precisa ser uma data real', () => {
  expect(pantrySchema.safeParse(base).success).toBe(true)
  expect(pantrySchema.safeParse({ ...base, expiresAt: '2026-12-30' }).success).toBe(true)
  expect(pantrySchema.safeParse({ ...base, expiresAt: '2026-02-30' }).success).toBe(false)
  expect(pantrySchema.safeParse({ ...base, name: '  ' }).success).toBe(false)
})

test('guarda a medida quando entende e o texto sempre', () => {
  expect(toPantryData({ ...base, quantity: '1,2 kg', expiresAt: '2026-12-30' })).toEqual({
    name: 'Tomates',
    ingredientKey: 'tomate',
    quantity: 1200,
    unit: 'G',
    quantityText: '1,2 kg',
    expiresAt: new Date('2026-12-30T00:00:00Z'),
  })

  expect(toPantryData({ ...base, quantity: 'Meia garrafa' })).toMatchObject({
    quantity: null,
    unit: null,
    quantityText: 'Meia garrafa',
    expiresAt: null,
  })

  expect(toPantryData({ ...base, quantity: '3' }).quantityText).toBe('3 un.')
})
