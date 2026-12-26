'use server'

import { revalidatePath } from 'next/cache'
import { photoQueries } from '@/lib/ai/photo-queries'
import { prisma } from '@/lib/prisma'
import { loadPhotoGaps, loadUsedPhotos } from '@/lib/recipe-photos'
import { runAction } from '@/lib/run-action'
import { findPhoto } from '@/lib/unsplash'

const MAX_SEARCHES = 20

export async function fillPhotos() {
  return runAction<{ filled: number; missing: number }>(async (userId) => {
    const [created, used] = await Promise.all([loadPhotoGaps(userId), loadUsedPhotos(userId)])

    const searched = created.slice(0, MAX_SEARCHES)
    const queries = await photoQueries(searched.map(({ title }) => title)).catch(() => [])

    const found = await Promise.all(
      searched.map(async ({ id }, index) => {
        const query = queries[index]
        const photo = query ? await findPhoto(query, used) : null

        return photo ? [{ id, next: { photoUrl: photo.url, photoCredit: photo.credit } }] : []
      }),
    )

    const updates = found.flat()

    await prisma.$transaction(
      updates.map(({ id, next }) =>
        prisma.recipe.updateMany({ where: { id, userId }, data: next }),
      ),
    )

    revalidatePath('/', 'layout')

    return {
      data: { filled: updates.length, missing: created.length - updates.length },
    }
  }, 'Não consegui buscar as fotos agora. Tente de novo em alguns minutos.')
}
