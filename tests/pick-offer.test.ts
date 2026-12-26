import { expect, test } from 'bun:test'
import { createIngredientBook } from '@/lib/ingredients'
import { catalogKeyOfProduct, matchesName } from '@/lib/match-product'
import {
  createShelf,
  leftoverCovers,
  purchasedQuantity,
  type StoredProduct,
  toOffer,
} from '@/lib/pick-offer'
import type { Quantity } from '@/lib/quantity'

const NOW = new Date('2026-12-25T12:00:00Z')

const book = createIngredientBook([])

const product = (
  id: string,
  name: string,
  cents: number,
  pack: Quantity | null,
  change: Partial<StoredProduct> = {},
): StoredProduct => ({
  id,
  name,
  cents,
  pack,
  market: 'TENDA',
  source: 'AUTO',
  photoUrl: null,
  checkedAt: NOW,
  ...change,
})

const need = (name: string, quantity: Quantity | null, countsPacks = false) => {
  const ingredientKey = book.find(name)?.key ?? null

  return { itemKey: ingredientKey ?? `nome:${name}`, name, ingredientKey, quantity, countsPacks }
}

const shelf = (
  products: StoredProduct[],
  choices: [string, string][] = [],
  allergies: ('MILK' | 'GLUTEN')[] = [],
) =>
  createShelf({
    products,
    choices: new Map(choices),
    rules: { allergies, avoid: [] },
    book,
    now: NOW,
  })

const kg = (value: number): Quantity => ({ value: value * 1000, unit: 'G' })

test('só combina produto que é mesmo o ingrediente', () => {
  const cases: [string, string | null][] = [
    ['Cenoura 500g (aprox. 4 Unidades)', 'cenoura'],
    ['Cenoura Saco 1kg', 'cenoura'],
    ['Carne Suína Moída Congelada Pamplona 500g', null],
    ['Carne Moída Bovina Congelada Brasa 500g', 'carne-moida'],
    ['Carne Moída com Purê de Batata e Arroz 300g', null],
    ['Filé Mignon Suíno Congelado Frimesa Kg', null],
    ['Filé Mignon Bovino 1kg', 'bife'],
    ['Costela Suína Congelada Aurora Kg', 'costelinha'],
    ['Batata Ruffles Churrasco 68g', null],
    ['Batata Sensacoes Peito Peru 70g', null],
    ['Macarrão Lámen Carne E Tomate Panco', null],
    ['Macarrão com Ovos Penne Select 500g', 'penne'],
    ['Macarrão Adria Basilar Penne Sêmola 400g', 'penne'],
    ['Macarrão com Ovos Espaguete Renata 500g', 'macarrao'],
    ['Macarrão com Molho Bolonhesa 300g', null],
    ['Batata Bem Brasil 700g Carinhas', null],
    ['Amendoim Pettiz 110 G Lemon Pepper', null],
    ['Feijão Fradinho Tipo 1 Solito Pacote 500g', 'feijao-fradinho'],
    ['Feijão Carioca Tipo 1 Solito 1kg', 'feijao'],
    ['Fermento Fleischmann Biológico 10g', null],
    ['Fermento Químico em Pó Royal 100g', 'fermento'],
    ['Coentro Kodilar 30g Grãos', null],
    ['Coentro Maço', 'coentro'],
    ['Costela Defumada Prieto 400g', null],
    ['Amendoim Dori Coberto Com Confeito Colorido - 150g', null],
    ['Batata Asterix 1kg', 'batata'],
    ['Macarrao Inst.renata 88g Expr.crem. 4 Queijos', null],
    ['Macarrão Instantâneo Nissin Lámen 75 g', 'macarrao-instantaneo'],
    ['Milho Para Pipoca Select 400g', null],
    ['Milho Verde em Conserva Quero 170g', 'milho'],
    ['Patinho bovino em Bifes Resfriado bandeja 400g', 'carne'],
    ['Massa Instantanea Renata Carne 85gr', null],
    ['Filé de Peito de Frango Moído Congelado 400 g', null],
    ['Batata Lays Sensações 70g', null],
    ['Óleo Orégano Olivia 500ml', null],
    ['Cebola Granulada Kitano Pouch 50g', 'cebola-po'],
    ['Cebola Saco 1Kg', 'cebola'],
    ['Amendoim Japonês Dori 500g', 'amendoim-japones'],
    ['Mistura para Bolo Dona Benta Cenoura 450g', 'mistura-bolo'],
    ['Leite Condensado Integral 395g', 'leite-condensado'],
    ['Leite em Pó Integral Piracanjuba 400g', 'leite-em-po'],
    ['Leite Fermentado Integral Activia com Aveia', 'leite-fermentado'],
    ['Leite Longa Vida Integral com Tampa Italac 1L', 'leite'],
    ['Ovo de Codorna em Conserva D Rei - 300g', null],
    ['Ovos de Codorna 30 Unidades', 'ovo-codorna'],
    ['Costela Bovina em Tiras 1kg', 'costela'],
    ['Paleta Suína Resfriada 1kg', 'paleta-suina'],
    ['Batata Congelada McCain 2kg', 'batata-congelada'],
    ['Água de Coco Select 200ml', 'agua-coco'],
    ['Polpa de Fruta Morango Select 100g', 'polpa'],
    ['Pão de Forma Integral Select 500g', 'pao-integral'],
    ['Ovos Grandes Branco 30 Unidades', 'ovo'],
    ['Arroz Tipo 1 Select 5Kg', 'arroz'],
    ['Arroz Integral Camil 1kg', 'arroz-integral'],
    ['Iogurte Natural Laranja, Cenoura e Mel Select 150g', null],
    ['Filé de Peito de Frango Swift 1kg', 'frango'],
    ['Peito de Frango Temperado Desfiado Swift 400g', null],
    ['Bife de Patinho Swift 1kg', 'bife'],
    ['Carne Moída de Patinho Swift 500g', 'carne-moida'],
    ['Milho Verde em Conserva Select 170g', 'milho'],
    ['Batata Palha 500g', 'batata-palha'],
    ['Batata-doce 1kg', 'batata-doce'],
    ['Farinha Láctea Nestlé 400g', 'farinha-lactea'],
    ['Morango Congelado com Chocolate Branco 150g', null],
    ['Morango Congelado De Marchi 1,02kg', 'frutas-congeladas'],
    ['Pão de Queijo Congelado 1kg', 'pao-de-queijo'],
    ['Tomate Pelado Lata 400g', null],
    ['Frigideira para Ovo Tramontina', null],
    ['Refrigerante Fanta Laranja 2L', 'refrigerante'],
    ['Massa para Lasanha Select 450g', null],
    ['Massa Lasanha Fácil Mezzani 1kg', 'lasanha'],
    ['Lasanha bolonhesa Seara 600g', null],
    ['Chocolate em Pó 50% Cacau Qualimax 1kg', null],
    ['Pão de Tortilha Original Rap10 297g', 'tortilha'],
    ['Empanado de Frango Tradicional Nuggets Sadia 300g', 'nuggets'],
    ['Milho Verde em Conserva Select em Lata 1,5 kg', 'milho'],
  ]

  expect(cases.map(([name]) => [name, catalogKeyOfProduct(name)])).toEqual(cases)
})

test('ingrediente fora do catálogo combina pelo começo do nome', () => {
  expect(matchesName('Merluza em Filé 800g', 'Merluza')).toBe(true)
  expect(matchesName('Merluza Empanada 800g', 'Merluza')).toBe(false)
  expect(matchesName('Leite de Coco 200ml', 'Leite')).toBe(false)
  expect(matchesName('Café Pilão 500g', 'cafe')).toBe(true)
  expect(matchesName('Café', '')).toBe(false)
})

test('sugere o que custa menos para cobrir o que falta', () => {
  const rice = [
    product('grande', 'Arroz Tipo 1 Select 5Kg', 1800, kg(5)),
    product('pequeno', 'Arroz Tipo 1 Select 1Kg', 409, kg(1)),
  ]

  expect(shelf(rice).pick(need('arroz', kg(0.2)))).toMatchObject({
    product: { id: 'pequeno' },
    packs: 1,
    cents: 409,
    unitCents: 409,
  })
  expect(shelf(rice).pick(need('arroz', kg(5)))?.product.id).toBe('grande')
})

test('arredonda para embalagens inteiras', () => {
  const tomato = product('t', 'Tomate Salada 500g', 800, kg(0.5))

  expect(toOffer(need('tomate', kg(0.7)), tomato, NOW)).toMatchObject({ packs: 2, cents: 1600 })
  expect(toOffer(need('tomate', kg(0.5)), tomato, NOW).packs).toBe(1)
  expect(toOffer(need('tomate', { value: 2, unit: 'UN' }), tomato, NOW)).toMatchObject({
    packs: 1,
    isExact: true,
  })
})

test('a sua escolha vence a mais barata', () => {
  const rice = [
    product('barato', 'Arroz A 1kg', 400, kg(1)),
    product('preferido', 'Arroz B 1kg', 700, kg(1)),
  ]

  const wanted = need('arroz', kg(1))

  expect(shelf(rice, [['arroz', 'preferido']]).pick(wanted)?.product.id).toBe('preferido')
  expect(shelf(rice, [['arroz', 'sumiu']]).pick(wanted)?.product.id).toBe('barato')
})

test('medida que não converte pede conferência', () => {
  const pizza = product('p', 'Pizza Calabresa 460g', 1500, { value: 460, unit: 'G' })

  expect(toOffer(need('pizza', { value: 3, unit: 'UN' }), pizza, NOW)).toMatchObject({
    packs: 1,
    isExact: false,
  })
  expect(toOffer(need('pizza', { value: 3, unit: 'UN' }, true), pizza, NOW)).toMatchObject({
    packs: 3,
    isExact: true,
  })
})

test('preço com mais de 8 dias é antigo', () => {
  const at = (date: string) =>
    toOffer(
      need('arroz', null),
      product('a', 'Arroz', 400, null, { checkedAt: new Date(date) }),
      NOW,
    ).isOld

  expect(at('2026-12-17T12:00:00Z')).toBe(false)
  expect(at('2026-12-17T11:59:00Z')).toBe(true)
})

test('nunca sugere produto com alergia', () => {
  const bread = [product('p', 'Pão de Forma com Leite 500g', 700, kg(0.5))]
  const milk = [product('l', 'Leite Integral 1L', 500, { value: 1000, unit: 'ML' })]

  expect(shelf(bread, [], ['MILK']).pick(need('pao', null))).toBeNull()
  expect(shelf(milk, [], ['MILK']).pick(need('leite', null))).toBeNull()
  expect(shelf(milk).pick(need('leite', null))?.product.id).toBe('l')
})

test('a compra põe na geladeira uma medida que tira o item da lista', () => {
  const tomato = product('t', 'Tomate 500g', 800, kg(0.5))
  const pizza = product('p', 'Pizza 460g', 1500, { value: 460, unit: 'G' })
  const wanted = need('tomate', { value: 5, unit: 'UN' })
  const pizzas = need('pizza', { value: 3, unit: 'UN' })

  expect(purchasedQuantity(wanted, toOffer(wanted, tomato, NOW))).toEqual(kg(1))
  expect(purchasedQuantity(pizzas, toOffer(pizzas, pizza, NOW))).toEqual({ value: 3, unit: 'UN' })
  expect(purchasedQuantity(wanted, null)).toEqual({ value: 5, unit: 'UN' })
  expect(purchasedQuantity(need('sal', null), null)).toBeNull()
})

test('a sobra da embalagem que já vai ser comprada cobre outra receita', () => {
  const rice = shelf([product('a', 'Arroz Tipo 1 1kg', 500, kg(1))])
  const wanted = need('arroz', kg(0.3))
  const line = { ...wanted, offer: rice.pick(wanted) }

  expect(leftoverCovers(line, need('arroz', kg(0.7)))).toBe(true)
  expect(leftoverCovers(line, need('arroz', kg(0.8)))).toBe(false)
  expect(leftoverCovers(line, need('arroz', null))).toBe(true)
  expect(leftoverCovers({ ...wanted, offer: null }, need('arroz', kg(0.1)))).toBe(false)
})

test('patinho em bifes serve como bife e como carne', () => {
  const beef = shelf([
    product('a', 'Patinho bovino em Bifes bandeja 400g', 1920, kg(0.4)),
    product('b', 'Filé Mignon Bovino 1kg', 10990, kg(1)),
  ])

  expect(beef.pick(need('bife', kg(0.3)))?.product.id).toBe('a')
  expect(beef.pick(need('carne', kg(0.3)))?.product.id).toBe('a')
})

test('bebida e avulso combinam pelas palavras do nome', () => {
  expect(matchesName('Suco de Uva Tial 100% Suco 1 L', 'Suco de uva')).toBe(true)
  expect(matchesName('Suco Integral de Uva Select 1,5L', 'Suco de uva')).toBe(true)
  expect(matchesName('Suco de Laranja 1L', 'Suco de uva')).toBe(false)
  expect(matchesName('Néctar de Uva 200ml', 'Suco de uva')).toBe(false)
})
