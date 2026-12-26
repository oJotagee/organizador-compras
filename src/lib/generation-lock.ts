import 'server-only'
import type { ActionResult } from './action-result'
import { prisma } from './prisma'

const EXPIRES_MS = 5 * 60_000

export async function withGenerationLock<T>(
  userId: string,
  work: () => Promise<ActionResult<T>>,
): Promise<ActionResult<T>> {
  const generatingAt = new Date()

  const { count } = await prisma.preferences.updateMany({
    where: {
      userId,
      OR: [
        { generatingAt: null },
        { generatingAt: { lt: new Date(generatingAt.getTime() - EXPIRES_MS) } },
      ],
    },
    data: { generatingAt },
  })

  if (!count) return { error: 'Já estou criando receitas. Espere terminar.' }

  try {
    return await work()
  } finally {
    await prisma.preferences.updateMany({
      where: { userId, generatingAt },
      data: { generatingAt: null },
    })
  }
}
