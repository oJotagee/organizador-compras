import 'server-only'

import { prisma } from './prisma'

export async function ownsFolder(userId: string, folderId: string | null) {
  if (!folderId) return true

  return (await prisma.folder.count({ where: { id: folderId, userId } })) > 0
}
