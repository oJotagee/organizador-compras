import { z } from 'zod'

export const UPLOADED_PHOTOS = 'https://res.cloudinary.com/'

export const UNSPLASH_PHOTOS = 'https://images.unsplash.com/'

const UNSPLASH_LINK = 'utm_source=compras_da_semana&utm_medium=referral'

export const UNSPLASH_HOME = `https://unsplash.com/?${UNSPLASH_LINK}`

export const photoKey = (url: string) => url.split('?')[0]

export const unsplashCredit = ({ name, username }: { name: string; username: string }) =>
  `Foto ilustrativa de ${name} (@${username}), Unsplash`

export function creditLink(credit: string) {
  const username = credit.match(/\(@([\w-]+)\), Unsplash$/)?.[1]

  return username ? `https://unsplash.com/@${username}?${UNSPLASH_LINK}` : null
}

export function photoSource(photo: string, width: number) {
  if (!photo.startsWith(UNSPLASH_PHOTOS)) return { src: photo }

  const url = new URL(photo)

  url.searchParams.set('w', String(width))

  return { src: url.toString(), unoptimized: true }
}

export const uploadedPhoto = z.url().startsWith(UPLOADED_PHOTOS, 'Envie a foto pelo botão').max(500)

export const recipePhoto = z.union(
  [
    uploadedPhoto,
    z.url().startsWith(UNSPLASH_PHOTOS).max(500),
    z.string().regex(/^\/receitas\/[a-z0-9-]+\.webp$/),
  ],
  { error: 'Envie a foto pelo botão' },
)
