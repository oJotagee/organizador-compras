import { expect, test } from 'bun:test'

import { INGREDIENT_CATALOG } from '@/lib/ingredient-catalog'
import { ingredientOptions, matchesOption } from '@/lib/ingredient-options'

const search = (query: string) =>
  ingredientOptions([])
    .flatMap(({ items }) => items)
    .filter((item) => matchesOption(item, query))
    .map(({ name }) => name)

test('a listagem mostra todos os alimentos do cadastro', () => {
  expect(search('')).toHaveLength(INGREDIENT_CATALOG.length)
})

test('a busca ignora acento, hífen e aceita outro nome', () => {
  expect(search('carne moida')).toEqual(['Carne moída'])
  expect(search('PIMENTA DO REINO')).toContain('Pimenta-do-reino')
  expect(search('mexerica')).toEqual(['Tangerina'])
  expect(search('xyz')).toEqual([])
})
