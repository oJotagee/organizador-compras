import { expect, test } from 'bun:test'

import { passwordSchema } from '@/app/(painel)/conta/_components/password-schema'

const valid = {
  currentPassword: 'senha-antiga',
  newPassword: 'senha-bem-nova',
  confirmPassword: 'senha-bem-nova',
}

test('aceita uma troca válida', () => {
  expect(passwordSchema.safeParse(valid).success).toBe(true)
})

test('recusa senha curta, repetida ou com confirmação diferente', () => {
  const short = { ...valid, newPassword: 'curta', confirmPassword: 'curta' }

  const same = { ...valid, newPassword: 'senha-antiga', confirmPassword: 'senha-antiga' }

  const different = { ...valid, confirmPassword: 'outra-coisa' }

  expect(passwordSchema.safeParse(short).success).toBe(false)
  expect(passwordSchema.safeParse(same).success).toBe(false)
  expect(passwordSchema.safeParse(different).success).toBe(false)
})
