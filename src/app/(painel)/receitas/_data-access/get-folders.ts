import 'server-only'

import { requireUserId } from '@/lib/current-user'
import { prisma } from '@/lib/prisma'

export async function getFolders() {
  const userId = await requireUserId()

  return prisma.folder.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  })
}
