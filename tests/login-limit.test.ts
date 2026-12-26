import { expect, test } from 'bun:test'

import { isLoginBlocked } from '@/lib/login-limit'

const now = new Date('2026-12-25T12:00:00Z')

const failures = (count: number, minutesAgo: number) =>
  Array.from({ length: count }, () => new Date(now.getTime() - minutesAgo * 60_000))

test('bloqueia depois de 5 erros em 15 minutos', () => {
  expect(isLoginBlocked(failures(5, 14), now)).toBe(true)
  expect(isLoginBlocked(failures(5, 16), now)).toBe(false)
  expect(isLoginBlocked(failures(4, 1), now)).toBe(false)
})
