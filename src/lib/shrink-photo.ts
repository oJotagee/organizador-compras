import { MAX_PHOTO_BYTES } from './image-type'

const MAX_SIDE = 2000

export async function shrinkPhoto(file: File) {
  if (file.size <= MAX_PHOTO_BYTES) return file

  const image = await createImageBitmap(file).catch(() => {
    throw new Error('Use uma foto JPG, PNG ou WebP.')
  })

  const scale = Math.min(1, MAX_SIDE / Math.max(image.width, image.height))

  const canvas = document.createElement('canvas')

  canvas.width = Math.round(image.width * scale)

  canvas.height = Math.round(image.height * scale)

  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height)

  image.close()

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85),
  )

  if (!blob) throw new Error('Não foi possível ler a foto. Escolha outra.')

  return new File([blob], 'foto.jpg', { type: 'image/jpeg' })
}
