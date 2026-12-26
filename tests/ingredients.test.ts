import { expect, test } from 'bun:test'
import { existsSync } from 'node:fs'

import { allergensInText } from '@/lib/allergens'
import { INGREDIENT_CATALOG } from '@/lib/ingredient-catalog'
import { createIngredientBook } from '@/lib/ingredients'

const { find: findIngredient, get: getIngredient } = createIngredientBook([])

test('reconhece plural, acento e descrição', () => {
  expect(findIngredient('Tomates maduros')?.key).toBe('tomate')
  expect(findIngredient('Peito de frango')?.key).toBe('frango')
  expect(findIngredient('dentes de alho picados')?.key).toBe('alho')
  expect(findIngredient('Limões')?.key).toBe('limao')
  expect(findIngredient('Cebola roxa, em rodelas')?.key).toBe('cebola-roxa')
  expect(findIngredient('ovos')?.key).toBe('ovo')
  expect(findIngredient('sal a gosto')?.key).toBe('sal')
})

test('não confunde produtos que só contêm o nome', () => {
  expect(findIngredient('Molho de alho')?.key).toBe('molho-alho')
  expect(findIngredient('Arroz')?.key).toBe('arroz')
  expect(findIngredient('Pão de alho')?.key).toBe('pao-alho')
  expect(findIngredient('Leite vegetal')?.contains).not.toContain('MILK')
  expect(findIngredient('Caldo de frango')?.key).toBe('caldo-galinha')
  expect(findIngredient('Leite de coco')?.key).toBe('leite-de-coco')
  expect(findIngredient('Creme de leite')?.key).toBe('creme-de-leite')
  expect(findIngredient('Farinha de arroz')?.key).toBe('farinha-arroz')
  expect(findIngredient('')).toBeNull()
})

test('todo item com foto tem o arquivo', () => {
  const missing = INGREDIENT_CATALOG.filter(
    ([key, , hasPhoto]) => hasPhoto && !existsSync(`public/ingredientes/${key}.webp`),
  )

  expect(missing).toEqual([])
  expect(getIngredient('tomate')?.photo).toBe('/ingredientes/tomate.webp')
  expect(getIngredient('lula')?.photo).toBe('/ingredientes/lula.webp')
})

test('ingrediente próprio é encontrado pelo nome e pela chave', () => {
  const book = createIngredientBook([
    {
      id: 'c1',
      name: 'Geleia de pimenta',
      photoUrl: null,
      defaultUnit: 'G',
      contains: ['SOY'],
      containsChecked: true,
    },
  ])

  expect(book.find('geleias de pimenta')?.key).toBe('proprio:c1')
  expect(book.get('proprio:c1')).toMatchObject({ contains: ['SOY'], defaultUnit: 'G' })
  expect(book.get('proprio:outro')).toBeNull()
  expect(findIngredient('Geleia de pimenta')).toBeNull()
})

test('marcas e besteiras comuns já existem', () => {
  expect(findIngredient('Coca-Cola')).toMatchObject({ key: 'refrigerante', isTreat: true })
  expect(findIngredient('Doritos')).toMatchObject({ key: 'salgadinho', isTreat: true })
  expect(findIngredient('Nutella')).toMatchObject({ key: 'nutella', isTreat: true })
  expect(findIngredient('Tomate')?.isTreat).toBe(false)
})

test('nenhum apelido aponta para dois itens', () => {
  const owners = new Map<string, string>()

  const repeated = INGREDIENT_CATALOG.flatMap(([key, name, , aliases]) =>
    [name, ...aliases].filter((alias) => {
      const other = owners.get(alias.toLowerCase())

      owners.set(alias.toLowerCase(), key)

      return other !== undefined && other !== key
    }),
  )

  expect(repeated).toEqual([])
})

test('milho comum não vira milho de pipoca', () => {
  const book = createIngredientBook([])

  expect(book.find('milho')?.key).toBe('milho')
  expect(book.find('milho de pipoca')?.key).toBe('milho-pipoca')
})

test('alimentos comuns do mercado estão no catálogo, com seus alergênicos', () => {
  expect(findIngredient('Chuchu picado')?.key).toBe('chuchu')
  expect(findIngredient('mexerica')?.key).toBe('tangerina')
  expect(findIngredient('Batata baroa')?.key).toBe('mandioquinha')
  expect(findIngredient('cerveja')?.contains).toEqual(['GLUTEN'])
  expect(findIngredient('cação')?.contains).toEqual(['FISH'])
  expect(findIngredient('cacau em pó')?.contains).toEqual([])
  expect(findIngredient('chocolate em pó')?.contains).toContain('MILK')
  expect(findIngredient('massa')?.key).toBe('macarrao')
})

test('o cadastro nunca esconde um alergênico que o nome entrega', () => {
  const hidden = INGREDIENT_CATALOG.flatMap(([, name, , , contains]) =>
    allergensInText(name)
      .filter((allergen) => !contains.includes(allergen))
      .map((allergen) => `${name}: ${allergen}`),
  )

  expect(hidden).toEqual([])
})

test('nenhum apelido aponta para dois ingredientes', () => {
  const lost = INGREDIENT_CATALOG.flatMap(([key, name, , aliases]) =>
    [name, ...aliases].filter((alias) => findIngredient(alias)?.key !== key),
  )

  expect(lost).toEqual([])
})
