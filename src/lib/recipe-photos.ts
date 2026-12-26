import 'server-only'
import { photoKey } from './photo-url'
import { prisma } from './prisma'

export async function loadUsedPhotos(userId: string) {
  const rows = await prisma.recipe.findMany({
    where: { userId, sourceType: 'AI', photoUrl: { not: null } },
    select: { photoUrl: true },
  })

  return new Set(rows.flatMap(({ photoUrl }) => (photoUrl ? photoKey(photoUrl) : [])))
}

export const loadPhotoGaps = (userId: string) =>
  prisma.recipe.findMany({
    where: { userId, sourceType: 'AI', photoUrl: null },
    select: { id: true, title: true },
    orderBy: { createdAt: 'desc' },
  })
