import { normalizeText } from './text'

export type RecipeSourceType = 'SOCIAL' | 'SITE' | 'TEXT' | 'PHOTO' | 'MANUAL' | 'CATALOG' | 'AI'

export type RecipeFilters = { search?: string; folderId?: string; lunchbox?: boolean }

const NETWORKS: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)tiktok\.com$/, 'TikTok'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'],
  [/(^|\.)(facebook\.com|fb\.watch)$/, 'Facebook'],
]

const LABELS: Record<RecipeSourceType, string> = {
  SOCIAL: 'Rede social',
  SITE: 'Site',
  TEXT: 'Texto colado',
  PHOTO: 'Lida de uma foto',
  MANUAL: 'Criada por você',
  CATALOG: 'Receita do app',
  AI: 'Sugerida pela IA',
}

export const matchesSearch = (title: string, search: string) =>
  normalizeText(title).includes(normalizeText(search))

export function networkName(url: string) {
  const host = URL.parse(url)?.hostname ?? ''

  return NETWORKS.find(([pattern]) => pattern.test(host))?.[1] ?? null
}

export function sourceLabel(type: RecipeSourceType, url: string | null) {
  if (type === 'SOCIAL' && url) return networkName(url) ?? LABELS.SOCIAL

  if (type === 'SITE' && url) return URL.parse(url)?.hostname.replace(/^www\./, '') ?? LABELS.SITE

  return LABELS[type]
}

export function recipesHref({ search, folderId, lunchbox }: RecipeFilters) {
  const params = new URLSearchParams()

  if (search?.trim()) params.set('busca', search.trim())

  if (folderId) params.set('pasta', folderId)

  if (lunchbox) params.set('marmita', '1')

  return params.size ? `/receitas?${params}` : '/receitas'
}
