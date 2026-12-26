import { networkName } from '../recipe-list'
import { findTags, readMeta, toPlainText } from './html'
import type { RecipeDraft } from './recipe-draft'
import { readStructuredRecipe, structuredDetails, toDraft } from './structured-recipe'

export { splitIngredient } from './split-ingredient'

export type ExtractedContent = {
  text: string
  imageUrl: string | null
  author: string | null
  recipe: RecipeDraft | null
}

const MAX_TEXT = 20_000

function readJsonString(html: string, key: string) {
  const match = html.match(new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`))

  if (!match) return ''

  try {
    return String(JSON.parse(`"${match[1]}"`))
  } catch {
    return ''
  }
}

function readCaption(description: string) {
  const text = description.trimEnd().replace(/\.$/, '')

  const start = text.match(/:\s*["“]/)

  if (!start || !/["”]$/.test(text)) return ''

  return text.slice((start.index ?? 0) + start[0].length, -1).trim()
}

function readSocial(network: string, html: string, meta: Map<string, string>) {
  const description = meta.get('og:description') ?? meta.get('description') ?? ''

  if (network === 'Instagram') {
    const author = meta.get('og:title')?.match(/^(.+?) (?:on|no|em) Instagram/)?.[1] ?? null

    return { text: readCaption(description), author }
  }

  if (network === 'TikTok') {
    return { text: readJsonString(html, 'desc'), author: readJsonString(html, 'nickname') || null }
  }

  if (network === 'YouTube') {
    const text = readJsonString(html, 'shortDescription')

    return { text, author: readJsonString(html, 'author') || null }
  }

  return { text: description, author: null }
}

function toAbsolute(image: string | null | undefined, url: string) {
  return image ? (URL.parse(image, url)?.href ?? null) : null
}

export function extractContent(html: string, url: string): ExtractedContent {
  const meta = readMeta(html)

  const network = networkName(url)

  const image =
    meta.get('og:image') ?? (network === 'TikTok' ? readJsonString(html, 'cover') : null)

  if (network) {
    const { text, author } = readSocial(network, html, meta)

    return {
      text: text.slice(0, MAX_TEXT),
      author,
      imageUrl: toAbsolute(image, url),
      recipe: null,
    }
  }

  const structured = readStructuredRecipe(html)

  if (!structured) {
    const text = toPlainText(html).slice(0, MAX_TEXT)

    return { text, author: null, imageUrl: toAbsolute(image, url), recipe: null }
  }

  const details = structuredDetails(structured)

  const [page] = findTags(html, 'html')

  const isPortuguese = /\slang\s*=\s*["']?pt/i.test(page?.tag ?? '')

  return {
    text: JSON.stringify(structured).slice(0, MAX_TEXT),
    author: details.author,
    imageUrl: toAbsolute(details.imageUrl ?? image, url),
    recipe: isPortuguese ? toDraft(structured) : null,
  }
}
