import { expect, test } from 'bun:test'
import { isSameDish } from '@/lib/same-dish'

test('trocar só a carne é o mesmo prato', () => {
  expect(isSameDish('Strogonoff de frango', 'Estrogonofe de carne')).toBe(true)
  expect(isSameDish('Estrogonofe de carne com arroz', 'Estrogonofe de frango')).toBe(true)
  expect(isSameDish('Escondidinho de frango', 'Escondidinho de carne')).toBe(true)
  expect(isSameDish('Frango grelhado', 'Frango grelhado')).toBe(true)
})

test('pratos diferentes continuam diferentes', () => {
  expect(isSameDish('Frango grelhado', 'Tilápia grelhada')).toBe(false)
  expect(isSameDish('Bolo de fubá', 'Bolo de cenoura')).toBe(false)
  expect(isSameDish('Panqueca de banana', 'Panqueca de carne')).toBe(false)
  expect(isSameDish('Frango xadrez', 'Frango com quiabo')).toBe(false)
})
