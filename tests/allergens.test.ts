import { expect, test } from 'bun:test'
import { findBlocks, type Rules } from '@/lib/allergens'
import { createIngredientBook } from '@/lib/ingredients'

const custom = {
  id: 'c1',
  name: 'Creme da vovó',
  photoUrl: null,
  defaultUnit: null,
  contains: [],
  containsChecked: false,
}

const book = createIngredientBook([custom])

const blocks = (names: string[], rules: Partial<Rules>, texts: string[] = []) =>
  findBlocks({ names, texts }, { allergies: [], avoid: [], ...rules }, book)

test('bloqueia o que contém o alergênico, com sinônimo e grafia diferente', () => {
  expect(blocks(['Muçarela'], { allergies: ['MILK'] })).toEqual(['Muçarela contém leite'])
  expect(blocks(['Manteiga'], { allergies: ['MILK'] })).toHaveLength(1)
  expect(blocks(['Requeijão light'], { allergies: ['MILK'] })).toHaveLength(1)
  expect(blocks(['Macarrão'], { allergies: ['GLUTEN'] })).toHaveLength(1)
  expect(blocks(['Queijo cheddar em fatias'], { allergies: ['MILK'] })).toHaveLength(1)
  expect(blocks(['Arroz, com queijo ralado'], { allergies: ['MILK'] })).toHaveLength(1)
  expect(blocks(['Farinha de amêndoas'], { allergies: ['NUTS'] })).toHaveLength(1)
})

test('não confunde alimento que só tem o nome parecido', () => {
  expect(blocks(['Leite de coco'], { allergies: ['MILK'] })).toEqual([])
  expect(blocks(['Couve manteiga'], { allergies: ['MILK'] })).toEqual([])
  expect(blocks(['Noz-moscada'], { allergies: ['NUTS'] })).toEqual([])
  expect(blocks(['Farinha de mandioca'], { allergies: ['GLUTEN'] })).toEqual([])
})

test('com alergia, ingrediente desconhecido ou sem conteúdo informado bloqueia', () => {
  expect(blocks(['Molho da casa'], { allergies: ['SOY'] })).toEqual([
    'Molho da casa não foi reconhecido',
  ])
  expect(blocks(['Molho da casa'], {})).toEqual([])
  expect(blocks(['Creme da vovó'], { allergies: ['MILK'] })).toHaveLength(1)
  expect(blocks(['Creme da vovó'], {})).toEqual([])
})

test('acha o alergênico citado só no preparo ou no título', () => {
  expect(blocks(['Arroz'], { allergies: ['MILK'] }, ['Finalize com queijo ralado.'])).toEqual([
    'O preparo cita leite',
  ])
  expect(blocks(['Arroz'], { allergies: ['MILK'] }, ['Junte o leite de coco.'])).toEqual([])
})

test('respeita a lista do que evitar', () => {
  expect(blocks(['Coentro fresco'], { avoid: ['coentro'] })).toHaveLength(1)
  expect(blocks(['Moranga'], { avoid: ['Abóbora'] })).toHaveLength(1)
  expect(blocks(['Cebolinha'], { avoid: ['cebola'] })).toEqual([])
  expect(blocks(['Arroz'], { avoid: ['pimentão'] }, ['Junte os pimentões.'])).toHaveLength(1)
})

test('intolerância à lactose aceita zero lactose, alergia a leite não', () => {
  const book = createIngredientBook([])
  const intolerant = { allergies: [], lactoseFree: true, avoid: [] }
  const allergic = { allergies: ['MILK' as const], lactoseFree: true, avoid: [] }
  const blocks = (name: string, step: string, rules: Rules) =>
    findBlocks({ names: [name], texts: [step] }, rules, book)

  expect(blocks('Leite', 'Ferva.', intolerant)).toEqual(['Leite contém lactose'])
  expect(blocks('Leite zero lactose', 'Junte o leite.', intolerant)).toEqual([])
  expect(blocks('Iogurte natural sem lactose', 'Misture.', intolerant)).toEqual([])
  expect(blocks('Leite zero lactose', 'Cubra com queijo.', intolerant)).toEqual([
    'O preparo cita lactose',
  ])
  expect(blocks('Leite zero lactose', 'Junte.', allergic)).toEqual([
    'Leite zero lactose contém leite',
  ])
  expect(blocks('Leite de coco', 'Junte o leite de coco.', intolerant)).toEqual([])
})
