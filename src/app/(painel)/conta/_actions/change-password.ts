'use server'

import { AuthError } from 'next-auth'

import { signIn } from '@/lib/auth'
import { getCurrentUser } from '@/lib/current-user'
import { hashPassword, verifyPassword } from '@/lib/password'
import { prisma } from '@/lib/prisma'

import { type PasswordInput, passwordSchema } from '../_components/password-schema'

export async function changePassword(input: PasswordInput): Promise<{ error?: string }> {
  const parsed = passwordSchema.safeParse(input)

  if (!parsed.success) return { error: 'Confira os campos e tente de novo.' }

  const { currentPassword, newPassword } = parsed.data

  let email: string

  try {
    const user = await getCurrentUser()

    if (!user) return { error: 'Sua sessão terminou. Entre de novo.' }

    email = user.email

    const stored = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { passwordHash: true },
    })

    if (!(await verifyPassword(currentPassword, stored.passwordHash))) {
      return { error: 'A senha atual está incorreta.' }
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: await hashPassword(newPassword), sessionVersion: { increment: 1 } },
    })
  } catch {
    return { error: 'Não foi possível trocar a senha. Tente de novo.' }
  }

  try {
    await signIn('credentials', {
      email,
      password: newPassword,
      redirectTo: `/conta?senha=${Date.now()}`,
    })
  } catch (error) {
    if (!(error instanceof AuthError)) throw error

    return { error: 'Senha trocada. Entre de novo com a nova senha.' }
  }

  return {}
}
