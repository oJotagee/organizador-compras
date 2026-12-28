import { expect, test } from 'bun:test'
import { SECTION_OF } from '@/data/ingredient-sections'
import { convert } from '@/lib/convert'
import { INGREDIENT_CATALOG } from '@/lib/ingredient-catalog'
import { createIngredientBook } from '@/lib/ingredients'
import { parseQuantity } from '@/lib/quantity'
import { sectionOf } from '@/lib/section'
import { ownedNeeds, shoppingNeed } from '@/lib/shopping-need'

const book = createIngredientBook([])

const item = (name: string, text: string) => {
  const quantity = parseQuantity(text)

  return {
    name,
    ingredientKey: book.find(name)?.key ?? null,
    quantity: quantity?.value ?? null,
    unit: quantity?.unit ?? null,
  }
}

const meal = (title: string, ingredients: ReturnType<typeof item>[], factor = 1) => ({
  title,
  factor,
  ingredients,
})

const need = (input: Partial<Parameters<typeof shoppingNeed>[0]>) =>
  shoppingNeed({ meals: [], drinks: [], pantry: [], book, ...input })

test('converte unidade, peso e volume', () => {
  expect(convert({ value: 2, unit: 'UN' }, 'G', 'tomate')).toEqual({ value: 240, unit: 'G' })
  expect(convert({ value: 240, unit: 'G' }, 'UN', 'tomate')).toEqual({ value: 2, unit: 'UN' })
  expect(convert({ value: 100, unit: 'ML' }, 'G', 'oleo')).toEqual({ value: 90, unit: 'G' })
  expect(convert({ value: 2, unit: 'UN' }, 'G', null)).toBeNull()
  expect(convert({ value: 2, unit: 'UN' }, 'G', 'ovo')).toBeNull()
})

test('junta o mesmo ingrediente de receitas diferentes', () => {
  const [tomato, ...others] = need({
    meals: [
      meal('Molho', [item('tomate italiano', '2')]),
      meal('Salada', [item('Tomate', '300 g')]),
    ],
  })

  expect(others).toEqual([])
  expect(tomato).toMatchObject({
    itemKey: 'tomate',
    quantity: { value: 540, unit: 'G' },
    recipes: ['Molho', 'Salada'],
  })
})

test('segue as porções da refeição', () => {
  const [rice] = need({ meals: [meal('Arroz', [item('arroz', '200 g')], 1.5)] })

  expect(rice.quantity).toEqual({ value: 300, unit: 'G' })
})

test('desconta a geladeira', () => {
  const meals = [meal('Arroz', [item('arroz', '400 g')])]

  expect(need({ meals, pantry: [item('Arroz', '1 kg')] })).toEqual([])
  expect(need({ meals, pantry: [item('Arroz', '100 g')] })[0].quantity?.value).toBe(300)
  expect(need({ meals, pantry: [item('Arroz', '')] })[0].quantity?.value).toBe(400)
})

test('a gosto só entra se não houver em casa', () => {
  const meals = [meal('Bife', [item('sal', 'a gosto')])]

  expect(need({ meals })[0]).toMatchObject({ itemKey: 'sal', quantity: null })
  expect(need({ meals, pantry: [item('Sal', '')] })).toEqual([])
})

test('água da receita não vai para a lista, mas água como bebida vai', () => {
  expect(need({ meals: [meal('Arroz', [item('água', '2 xícaras')])] })).toEqual([])
  expect(need({ drinks: [{ name: 'Água', quantity: 2 }] })).toHaveLength(1)
})

test('bebida desconta o que já tem', () => {
  const [soda] = need({
    drinks: [{ name: 'Refrigerante', quantity: 2 }],
    pantry: [item('Coca-Cola', '1 un')],
  })

  expect(soda).toMatchObject({ quantity: { value: 1, unit: 'UN' }, countsPacks: true })
})

test('ingrediente sem cadastro junta pelo nome', () => {
  const meals = [
    meal('A', [item('Kimchi', '100 g')]),
    meal('B', [item('kimchi', '50 g'), item('Kimchi', '1')]),
  ]

  expect(need({ meals })).toEqual([
    expect.objectContaining({
      itemKey: 'nome:kimchi',
      quantity: { value: 150, unit: 'G' },
      isPartial: true,
    }),
  ])
})

test('todo ingrediente do catálogo tem seção', () => {
  expect(INGREDIENT_CATALOG.map(([key]) => key).filter((key) => !SECTION_OF.has(key))).toEqual([])
  expect(sectionOf('Merluza', null)).toBe('PEIXES')
  expect(sectionOf('Kimchi', null)).toBe('OUTROS')
})

test('separa alimentos escritos na mesma linha', () => {
  const keysOf = (...names: string[]) =>
    need({
      meals: [
        meal(
          'Salada',
          names.map((name) => item(name, 'a gosto')),
        ),
      ],
    })
      .map(({ itemKey }) => itemKey)
      .toSorted()

  expect(keysOf('Sal, pimenta-do-reino')).toEqual(['pimenta-do-reino', 'sal'])
  expect(keysOf('Sal e pimenta-do-reino moída na hora')).toEqual(['pimenta-do-reino', 'sal'])
  expect(keysOf('Sal e pimenta')).toEqual(['pimenta-do-reino', 'sal'])
  expect(keysOf('Tomate, pepino e alface')).toEqual(['alface', 'pepino', 'tomate'])
  expect(keysOf('Pepino em rodelas')).toEqual(['pepino'])
  expect(keysOf('Carne moída, sem gordura')).toEqual(['carne-moida'])
  expect(keysOf('Biscoito de água e sal')).toEqual(['biscoito'])
})

test('separa o que as receitas pedem e a geladeira já cobre', () => {
  const pantry = [item('Arroz', '4,5 kg'), item('Tomate', '1'), item('Sal', '500 g')]

  const meals = [
    meal('Almoço', [item('Arroz', '300 g'), item('Tomate', '3'), item('Sal', 'a gosto')]),
  ]

  const names = (needs: { name: string }[]) => needs.map(({ name }) => name)

  expect(names(ownedNeeds({ meals, drinks: [], pantry, book }))).toEqual(['Arroz', 'Sal'])
  expect(names(need({ meals, pantry }))).toEqual(['Tomate'])
  expect(ownedNeeds({ meals, drinks: [], pantry: [], book })).toEqual([])
})

test('ingrediente parecido em casa cobre o da receita, sem contar duas vezes', () => {
  const pantry = [item('Cebola-roxa', '300 g'), item('Penne', '500 g'), item('Tilápia', '2 un')]

  const missing = (...ingredients: ReturnType<typeof item>[]) =>
    need({ meals: [meal('a', ingredients)], pantry }).map(({ name, quantity }) => [
      name,
      quantity?.value,
    ])

  expect(missing(item('Cebola', '2'), item('Macarrão', '180 g'))).toEqual([])
  expect(missing(item('Filé de panga', '240 g'))).toEqual([])
  expect(missing(item('Cebola', '2'), item('Cebola-roxa', '1'))).toEqual([['Cebola', 1]])
  expect(missing(item('Lasanha', '200 g'))).toHaveLength(1)
})
