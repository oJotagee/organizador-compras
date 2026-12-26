import 'server-only'

import { recipeFromContent } from '../ai/recipe-from-content'
import { uploadImage } from '../cloudinary'
import { detectImageType } from '../image-type'
import { networkName } from '../recipe-list'
import { extractContent } from './extract'
import type { ImportedRecipe } from './recipe-draft'
import { ImportError, safeFetch } from './safe-fetch'

async function copyPhoto(imageUrl: string | null, userId: string) {
  if (!imageUrl) return null

  try {
    const { body } = await safeFetch(imageUrl)

    return detectImageType(body) ? await uploadImage(body, userId) : null
  } catch {
    return null
  }
}

export async function importLink(link: string, userId: string): Promise<ImportedRecipe | null> {
  const page = await safeFetch(link)

  if (!page.contentType.includes('html')) throw new ImportError('unavailable')

  const content = extractContent(new TextDecoder().decode(page.body), page.url)

  if (!content.recipe && !content.text) return null

  const draft = content.recipe ?? (await recipeFromContent({ text: content.text }))

  if (!draft) return null

  return {
    ...draft,
    photoUrl: await copyPhoto(content.imageUrl, userId),
    sourceType: networkName(page.url) ? 'SOCIAL' : 'SITE',
    sourceUrl: page.url,
    author: content.author?.slice(0, 120) ?? null,
  }
}
