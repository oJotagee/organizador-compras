'use server'

import { uploadImage } from '@/lib/cloudinary'
import { detectImageType, MAX_PHOTO_BYTES } from '@/lib/image-type'
import { runAction } from '@/lib/run-action'

export async function uploadPhoto(formData: FormData) {
  return runAction<{ url: string }>(async (userId) => {
    const file = formData.get('photo')

    if (!(file instanceof File) || file.size === 0) return { error: 'Escolha uma foto.' }

    if (file.size > MAX_PHOTO_BYTES) return { error: 'A foto passa de 4 MB. Escolha uma menor.' }

    const bytes = new Uint8Array(await file.arrayBuffer())

    if (!detectImageType(bytes)) return { error: 'Use uma foto JPG, PNG ou WebP.' }

    return { data: { url: await uploadImage(bytes, userId) } }
  }, 'Não foi possível enviar a foto. Tente de novo.')
}
