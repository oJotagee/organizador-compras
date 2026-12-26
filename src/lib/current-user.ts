import 'server-only'

import { redirect } from 'next/navigation'
import { cache } from 'react'

import { auth } from './auth'
import { prisma } from './prisma'

export const getCurrentUser = cache(async () => {
  const session = await auth()

  if (!session?.user.id) return null

  return prisma.user.findFirst({
    where: { id: session.user.id, sessionVersion: session.user.sessionVersion },
    select: { id: true, email: true },
  })
})

export async function requireUserId() {
  const user = await getCurrentUser()

  if (!user) redirect('/entrar')

  return user.id
}
