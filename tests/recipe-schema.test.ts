import { expect, test } from 'bun:test'

import { emptyRecipe, recipeSchema } from '@/app/(painel)/receitas/_components/recipe-schema'
import { createIngredientBook } from '@/lib/ingredients'
import { toRecipeData } from '@/lib/recipe-data'

const valid = {
  ...emptyRecipe('0b6f3c0e-6f0a-4c43-9d53-3f1f4f0a1a11'),
  title: 'Arroz com frango',
  servings: 2,
  ingredients: [
    { name: 'Arroz', quantity: '1 1/2 xícara' },
    { name: 'Sal', quantity: '' },
  ],
  steps: [{ text: 'Cozinhe tudo.' }],
}

const accepts = (change: object) => recipeSchema.safeParse({ ...valid, ...change }).success

test('aceita receita com ingrediente sem quantidade', () => {
  expect(accepts({})).toBe(true)
})

test('exige título, porções, ingrediente e passo', () => {
  expect(accepts({ title: ' ' })).toBe(false)
  expect(accepts({ servings: 0 })).toBe(false)
  expect(accepts({ servings: 51 })).toBe(false)
  expect(accepts({ servings: Number.NaN })).toBe(false)
  expect(accepts({ servings: 50 })).toBe(true)
  expect(accepts({ ingredients: [] })).toBe(false)
  expect(accepts({ steps: [] })).toBe(false)
})

test('só aceita foto do Cloudinary e link http', () => {
  expect(accepts({ photoUrl: 'https://res.cloudinary.com/x/image/upload/a.jpg' })).toBe(true)
  expect(accepts({ photoUrl: 'https://res.cloudinary.com.evil.com/a.jpg' })).toBe(false)
  expect(accepts({ photoUrl: 'https://site.com/a.jpg' })).toBe(false)
  expect(accepts({ sourceUrl: 'javascript:alert(1)' })).toBe(false)
  expect(accepts({ sourceUrl: 'https://www.instagram.com/reel/abc/' })).toBe(true)
})

test('separa medida, ordem e ingrediente do catálogo', () => {
  const { ingredients, steps } = toRecipeData(recipeSchema.parse(valid), createIngredientBook([]))

  expect(ingredients).toEqual([
    {
      position: 0,
      name: 'Arroz',
      ingredientKey: 'arroz',
      quantity: 360,
      unit: 'ML',
      originalText: '1 1/2 xícara',
    },
    {
      position: 1,
      name: 'Sal',
      ingredientKey: 'sal',
      quantity: null,
      unit: null,
      originalText: '',
    },
  ])

  expect(steps).toEqual([{ position: 0, text: 'Cozinhe tudo.' }])
})
