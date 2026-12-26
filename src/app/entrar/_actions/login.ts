'use server'

import { AuthError, CredentialsSignin } from 'next-auth'

import { signIn } from '@/lib/auth'

import { type LoginInput, loginSchema } from '../_components/login-schema'

const MESSAGES: Record<string, string> = {
  credentials: 'E-mail ou senha incorretos.',
  too_many_attempts: 'Muitas tentativas. Tente de novo em 15 minutos.',
}

export async function login(input: LoginInput): Promise<{ error?: string }> {
  const parsed = loginSchema.safeParse(input)

  if (!parsed.success) return { error: MESSAGES.credentials }

  try {
    await signIn('credentials', { ...parsed.data, redirectTo: '/inicio' })
  } catch (error) {
    if (!(error instanceof AuthError)) throw error

    const code = error instanceof CredentialsSignin ? error.code : ''

    return { error: MESSAGES[code] ?? 'Não foi possível entrar agora. Tente de novo em instantes.' }
  }

  return {}
}
