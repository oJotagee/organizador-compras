import { expect, test } from 'bun:test'
import { fitBudget } from '@/lib/fit-budget'

const line = (key: string, cents: number | null, meals: number[] = []) => ({
  key,
  meals,
  offer: cents === null ? null : { cents },
})

const fit = (lines: ReturnType<typeof line>[], limit: number) => [...fitBudget(lines, limit)].sort()

test('completa primeiro a refeição mais próxima', () => {
  const lines = [line('peixe', 3000, [1]), line('arroz', 1000, [0, 1]), line('frango', 2000, [0])]

  expect(fit(lines, 3000)).toEqual(['arroz', 'frango'])
  expect(fit(lines, 6000)).toEqual(['arroz', 'frango', 'peixe'])
})

test('pula a refeição que não cabe e completa a seguinte', () => {
  const lines = [line('picanha', 9000, [0]), line('batata', 500, [0]), line('ovo', 1200, [1])]

  expect(fit(lines, 1500)).toEqual(['ovo'])
})

test('a sobra entra com item solto, mesmo sem completar a refeição', () => {
  const lines = [line('picanha', 9000, [0]), line('batata', 500, [0]), line('sabão', 700)]

  expect(fit(lines, 1200)).toEqual(['batata', 'sabão'])
  expect(fit(lines, 1199)).toEqual(['batata'])
})

test('item sem preço não entra, e valor gasto não escolhe nada', () => {
  const lines = [line('salsa', null, [0]), line('ovo', 1200, [0])]

  expect(fit(lines, 1200)).toEqual(['ovo'])
  expect(fit(lines, 0)).toEqual([])
  expect(fit(lines, -500)).toEqual([])
})
