'use server'

import { recipeFromContent } from '@/lib/ai/recipe-from-content'
import { getCurrentUser } from '@/lib/current-user'
import { detectImageType, MAX_PHOTO_BYTES } from '@/lib/image-type'
import { importLink } from '@/lib/import/import-link'
import type { ImportedRecipe } from '@/lib/import/recipe-draft'
import { ImportError } from '@/lib/import/safe-fetch'

import { networkName } from '@/lib/recipe-list'

import { importSchema } from '../_components/import-schema'

type ImportResult = {
  data?: ImportedRecipe
  error?: { message: string; suggestPaste: boolean }
}

const failure = (message: string, suggestPaste = false): ImportResult => ({
  error: { message, suggestPaste },
})

const UNREADABLE = 'Não consegui ler a receita nesse link. Cole a legenda ou envie um print.'

const NOT_FOUND = 'Não encontrei uma receita com ingredientes nesse conteúdo.'

async function readPhoto(photo: File) {
  const bytes = new Uint8Array(await photo.arrayBuffer())

  const type = detectImageType(bytes)

  return type ? `data:${type};base64,${Buffer.from(bytes).toString('base64')}` : null
}

export async function importRecipe(formData: FormData): Promise<ImportResult> {
  try {
    const user = await getCurrentUser()

    if (!user) return failure('Sua sessão terminou. Entre de novo.')

    const parsed = importSchema.safeParse(Object.fromEntries(formData))

    if (!parsed.success) return failure(parsed.error.issues[0].message)

    const input = parsed.data

    if (input.type === 'link') {
      const recipe = await importLink(input.link, user.id)

      return recipe ? { data: recipe } : failure(UNREADABLE, true)
    }

    const { link } = input

    const origin = { photoUrl: null, sourceUrl: link ?? null, author: null }

    const linkType = link && (networkName(link) ? 'SOCIAL' : 'SITE')

    if (input.type === 'text') {
      const draft = await recipeFromContent({ text: input.text })

      return draft
        ? { data: { ...draft, ...origin, sourceType: linkType || 'TEXT' } }
        : failure(NOT_FOUND)
    }

    if (input.photo.size > MAX_PHOTO_BYTES) {
      return failure('A foto passa de 4 MB. Escolha uma menor.')
    }

    const imageDataUrl = await readPhoto(input.photo)

    if (!imageDataUrl) return failure('Use uma foto JPG, PNG ou WebP.')

    const draft = await recipeFromContent({ imageDataUrl })

    return draft
      ? { data: { ...draft, ...origin, sourceType: linkType || 'PHOTO' } }
      : failure(NOT_FOUND)
  } catch (error) {
    if (error instanceof ImportError) {
      return error.code === 'invalid_url'
        ? failure('Esse link não é válido. Copie o endereço completo.')
        : failure(UNREADABLE, true)
    }

    console.error('Falha ao importar receita', error instanceof Error ? error.name : 'desconhecida')

    return failure('Não foi possível organizar a receita agora. Tente de novo ou crie do zero.')
  }
}
