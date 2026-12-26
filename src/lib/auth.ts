import 'server-only'

import { headers } from 'next/headers'
import NextAuth, { CredentialsSignin } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { z } from 'zod'

import { isLoginBlocked, LOGIN_WINDOW_MS } from './login-limit'
import { verifyPassword } from './password'
import { prisma } from './prisma'

class TooManyAttempts extends CredentialsSignin {
  code = 'too_many_attempts'
}

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
  password: z.string().min(1).max(128),
})

const UNKNOWN_USER_HASH = `scrypt$${Buffer.alloc(16).toString('base64')}$${Buffer.alloc(64).toString('base64')}`

async function getClientIp() {
  const list = await headers()

  return list.get('x-real-ip') ?? list.get('x-forwarded-for')?.split(',')[0].trim() ?? 'local'
}

async function registerAttempt(ip: string) {
  const now = new Date()

  await prisma.loginAttempt.deleteMany({
    where: { createdAt: { lt: new Date(now.getTime() - LOGIN_WINDOW_MS) } },
  })

  const attempt = await prisma.loginAttempt.create({ data: { ip } })

  const others = await prisma.loginAttempt.findMany({
    where: { ip, id: { not: attempt.id } },
    select: { createdAt: true },
  })

  const dates = others.map(({ createdAt }) => createdAt)

  if (!isLoginBlocked(dates, now)) return

  await prisma.loginAttempt.delete({ where: { id: attempt.id } })

  throw new TooManyAttempts()
}

export const { auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt' },
  pages: { signIn: '/entrar' },
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw)

        if (!parsed.success) return null

        const ip = await getClientIp()

        await registerAttempt(ip)

        const user = await prisma.user.findUnique({ where: { email: parsed.data.email } })

        const valid = await verifyPassword(
          parsed.data.password,
          user?.passwordHash ?? UNKNOWN_USER_HASH,
        )

        if (!user || !valid) return null

        await prisma.loginAttempt.deleteMany({ where: { ip } })

        return { id: user.id, email: user.email, sessionVersion: user.sessionVersion }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id
        token.sessionVersion = user.sessionVersion
      }

      return token
    },
    session({ session, token }) {
      session.user.id = token.sub ?? ''
      session.user.sessionVersion = Number(token.sessionVersion ?? -1)

      return session
    },
  },
})
