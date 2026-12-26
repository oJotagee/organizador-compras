import 'server-only'
import { z } from 'zod'
import { unsplashEnv } from './env'
import { photoKey, UNSPLASH_PHOTOS, unsplashCredit } from './photo-url'
import { pickPhoto } from './pick-photo'

const API = 'https://api.unsplash.com'

const answerSchema = z.object({
  results: z.array(
    z.object({
      description: z.string().nullable(),
      alt_description: z.string().nullable(),
      urls: z.object({ regular: z.url() }),
      links: z.object({ download_location: z.url() }),
      user: z.object({ name: z.string(), username: z.string() }),
    }),
  ),
})

const TIMEOUT_MS = 8000

async function request(url: string) {
  const response = await fetch(url, {
    headers: { Authorization: `Client-ID ${unsplashEnv().UNSPLASH_ACCESS_KEY}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  })

  if (!response.ok) throw new Error(`Unsplash respondeu ${response.status}`)

  return response.json()
}

export async function findPhoto(query: string, used: Set<string>) {
  try {
    const params = new URLSearchParams({
      query,
      per_page: '20',
      orientation: 'landscape',
      content_filter: 'high',
    })

    const { results } = answerSchema.parse(await request(`${API}/search/photos?${params}`))

    const photos = results
      .filter(({ urls }) => urls.regular.startsWith(UNSPLASH_PHOTOS))
      .map((photo) => ({
        ...photo,
        id: photoKey(photo.urls.regular),
        description: `${photo.alt_description ?? ''} ${photo.description ?? ''}`,
      }))

    const photo = pickPhoto(photos, query, used)

    if (!photo) return null

    used.add(photo.id)

    if (photo.links.download_location.startsWith(`${API}/`)) {
      await request(photo.links.download_location).catch(() => null)
    }

    return { url: photo.urls.regular, credit: unsplashCredit(photo.user) }
  } catch (error) {
    console.error('Foto não encontrada', error instanceof Error ? error.message : 'erro')

    return null
  }
}
