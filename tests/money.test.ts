import { expect, test } from 'bun:test'
import { formatMoney, parseMoney } from '@/lib/money'

test('lê dinheiro escrito à mão', () => {
  expect(parseMoney('R$ 1.234,56')).toBe(123456)
  expect(parseMoney('4,09')).toBe(409)
  expect(parseMoney('4.09')).toBe(409)
  expect(parseMoney('300')).toBe(30000)
  expect(parseMoney('0')).toBeNull()
  expect(parseMoney('grátis')).toBeNull()
  expect(parseMoney('-5')).toBeNull()
  expect(parseMoney('')).toBeNull()
})

test('mostra em reais', () => {
  expect(formatMoney(123456)).toBe('R$ 1.234,56')
})
