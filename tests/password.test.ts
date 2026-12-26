import { expect, test } from 'bun:test'

import { hashPassword, verifyPassword } from '@/lib/password'

test('confere a senha certa e recusa a errada', async () => {
  const stored = await hashPassword('certa')

  expect(await verifyPassword('certa', stored)).toBe(true)
  expect(await verifyPassword('errada', stored)).toBe(false)
})

test('usa um sal diferente a cada vez', async () => {
  expect(await hashPassword('x')).not.toBe(await hashPassword('x'))
})

test('recusa hash inválido sem lançar', async () => {
  expect(await verifyPassword('x', 'lixo')).toBe(false)
  expect(await verifyPassword('x', 'scrypt$$')).toBe(false)
})
