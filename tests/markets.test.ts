import { expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'
import { readCofesa } from '@/lib/markets/cofesa'
import { readSwift, readSwiftRegion } from '@/lib/markets/swift'
import { readTenda } from '@/lib/markets/tenda'
import swift from './fixtures/swift.json'
import tenda from './fixtures/tenda.json'

const cofesa = readFileSync(`${import.meta.dir}/fixtures/cofesa-hortifruti.txt`, 'utf8')

test('Tenda: preço, embalagem e estoque da loja de Itapetininga', () => {
  const products = readTenda(tenda)

  expect(products[0]).toMatchObject({
    market: 'TENDA',
    name: 'Arroz Tipo 1 Select 1Kg',
    cents: 409,
    pack: { value: 1000, unit: 'G' },
    available: true,
  })
  expect(products.find(({ name }) => name.includes('Momiji'))?.available).toBe(false)
})

test('Tenda: descarta preço inválido e recusa resposta estranha', () => {
  const [item] = tenda.products

  const read = (change: object) => readTenda({ products: [{ ...item, ...change }] })

  expect(read({ price: 0 })).toEqual([])
  expect(read({ price: undefined })).toEqual([])
  expect(read({ price: -1 })).toEqual([])
  expect(read({ inventory: [{ branchId: '4', totalAvailable: 10 }] })[0].available).toBe(false)
  expect(read({ thumbnail: 'https://outro.site/foto.jpg' })[0].photoUrl).toBeNull()
  expect(() => readTenda({ error: 'x' })).toThrow()
})

test('Swift: ignora faixa de peso e marca o que está sem estoque', () => {
  const products = readSwift(swift)

  expect(products.some(({ name }) => name.includes('Combo de'))).toBe(false)
  expect(products[0]).toMatchObject({
    name: 'Bife de Patinho Swift 1kg',
    cents: 5690,
    pack: { value: 1000, unit: 'G' },
    available: true,
  })
  expect(products.find(({ name }) => name === 'Carne Moída de Patinho Swift 1kg')?.available).toBe(
    false,
  )
  expect(() => readSwift('<html>')).toThrow()
})

test('Swift: usa a primeira região com loja', () => {
  expect(
    readSwiftRegion([
      { id: 'vazia', sellers: [] },
      { id: 'cidade', sellers: [{ id: 'loja' }] },
    ]),
  ).toBe('cidade')
  expect(readSwiftRegion([])).toBeNull()
})

test('Cofesa: vale o preço atual, nunca o riscado', () => {
  const { products, skipped } = readCofesa(cofesa)

  expect(products.map(({ name, cents, pack }) => [name, cents, pack?.value])).toEqual([
    ['Laranja Pera 1kg (aprox. 4 Unidades)', 219, 1000],
    ['Limão Tahiti 500g (aprox. 5 Unidades)', 365, 500],
    ['Tomate Salada 500g (aprox. 2 Unidades)', 1600, 500],
  ])
  expect(skipped).toBe(1)
})

test('Cofesa: texto de outra página e preço ilegível não viram produto', () => {
  expect(readCofesa('Entrar\nMinha conta\nR$')).toEqual({ products: [], skipped: 1 })
  expect(readCofesa('Olá')).toEqual({ products: [], skipped: 0 })
  expect(readCofesa('Alface Crespa\nR$ --\n/un')).toEqual({ products: [], skipped: 1 })
})

test('Cofesa: lê produto sem a linha de preço por quilo', () => {
  expect(readCofesa('Alface Crespa\r\nR$ 3,99\r\n/un').products[0]).toMatchObject({
    name: 'Alface Crespa',
    cents: 399,
    pack: { value: 1, unit: 'UN' },
  })
})
