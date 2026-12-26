import { expect, test } from 'bun:test'

import { expiryLabel, expiryStatus, todayInSaoPaulo } from '@/lib/expiry'

const today = '2026-12-25'

test('classifica a validade', () => {
  expect(expiryStatus('2026-12-25', today)).toBe('soon')
  expect(expiryStatus('2026-12-24', today)).toBe('expired')
  expect(expiryStatus('2026-12-28', today)).toBe('soon')
  expect(expiryStatus('2026-12-29', today)).toBe('ok')
  expect(expiryStatus(null, today)).toBe('none')
})

test('usa o dia de São Paulo mesmo à noite', () => {
  expect(todayInSaoPaulo(new Date('2026-12-26T02:00:00Z'))).toBe('2026-12-25')
  expect(todayInSaoPaulo(new Date('2026-12-26T03:00:00Z'))).toBe('2026-12-26')
})

test('escreve a validade em pt-BR', () => {
  expect(expiryLabel('2026-12-24', today)).toBe('Venceu em 24/12')
  expect(expiryLabel('2026-12-25', today)).toBe('Vence hoje')
  expect(expiryLabel('2026-12-26', today)).toBe('Vence amanhã')
  expect(expiryLabel('2026-12-30', today)).toBe('Vence em 30/12')
  expect(expiryLabel('2027-02-14', today)).toBe('Vence em 14/02/2027')
  expect(expiryLabel(null, today)).toBe('')
})
