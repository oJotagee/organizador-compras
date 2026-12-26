import type { Allergen } from './allergens'
import { INGREDIENT_CATALOG, TREAT_KEYS } from './ingredient-catalog'
import type { QuantityUnit } from './quantity'
import { normalizeText } from './text'

export type Ingredient = {
  key: string
  name: string
  photo: string | null
  contains: Allergen[]
  isChecked: boolean
  isTreat: boolean
  isCustom: boolean
  defaultUnit: QuantityUnit | null
}

export type CustomIngredient = {
  id: string
  name: string
  photoUrl: string | null
  defaultUnit: QuantityUnit | null
  contains: Allergen[]
  containsChecked: boolean
}

export type IngredientBook = {
  find: (name: string) => Ingredient | null
  get: (key: string | null) => Ingredient | null
}

export const CUSTOM_PREFIX = 'proprio:'

const DESCRIPTORS = new Set(
  (
    'maduro madura fresco fresca picado picada ralado ralada cozido cozida grande medio media pequeno pequena ' +
    'fatiado fatiada amassado amassada descascado descascada inteiro inteira congelado congelada limpo limpa ' +
    'triturado triturada batido batida bem lavado lavada organico organica cortado cortada espremido espremida desfiado desfiada'
  ).split(' '),
)

const PORTION = /^(dente|folha|ramo|fatia|cubo|tira|pedaco|maco|talo|cabeca|unidade|file)s?\s+de\s+/

function singular(token: string) {
  if (/(oes|aes)$/.test(token)) return token.replace(/(oes|aes)$/, 'ao')

  if (token.endsWith('ns')) return token.replace(/ns$/, 'm')

  return token.length > 3 ? token.replace(/s$/, '') : token
}

function toWords(text: string) {
  return normalizeText(text)
    .replace(/\(.*?\)/g, ' ')
    .replace(/[-/]/g, ' ')
    .split(',')[0]
    .replace(
      /\s+(a gosto|na hora|em (rodelas|cubos|tiras|fatias|pedacos)|sem|zero|para|cortad[oa]s?|picad[oa]s?)\b.*$/,
      '',
    )
    .split(/\s+/)
    .filter(Boolean)
}

const toKey = (words: string[]) => words.map(singular).join(' ')

export const toIngredientKey = (text: string) =>
  toKey(
    normalizeText(text)
      .split(/[^\p{L}\p{N}]+/u)
      .filter(Boolean),
  )

const byAlias = new Map<string, Ingredient>()

for (const [key, name, hasPhoto, aliases, contains] of INGREDIENT_CATALOG) {
  const ingredient = {
    key,
    name,
    photo: hasPhoto ? `/ingredientes/${key}.webp` : null,
    contains,
    isChecked: true,
    isTreat: TREAT_KEYS.has(key),
    isCustom: false,
    defaultUnit: null,
  }

  for (const alias of [name, ...aliases]) byAlias.set(toKey(toWords(alias)), ingredient)
}

const byKey = new Map([...byAlias.values()].map((ingredient) => [ingredient.key, ingredient]))

export const ingredientNameKey = (name: string) => toKey(toWords(name))

function candidatesOf(name: string) {
  const words = toWords(name)
  const plain = words.filter((word) => !DESCRIPTORS.has(singular(word)))
  const candidates = [words, plain].map(toKey)

  return [...candidates, ...candidates.map((text) => text.replace(PORTION, ''))]
}

export function splitNames(name: string, book: IngredientBook) {
  const parts = name
    .split(/,|\s+e\s+/i)
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length < 2 || !parts.every((part) => book.find(part))) return [name]

  const hasSalt = parts.some((part) => book.find(part)?.key === 'sal')

  return parts.map((part) =>
    hasSalt && book.find(part)?.key === 'pimenta' ? 'Pimenta-do-reino' : part,
  )
}

export function createIngredientBook(custom: CustomIngredient[]): IngredientBook {
  const own = custom.map(
    ({ id, name, photoUrl, contains, containsChecked, defaultUnit }): Ingredient => ({
      key: `${CUSTOM_PREFIX}${id}`,
      name,
      photo: photoUrl,
      contains,
      isChecked: containsChecked,
      isTreat: false,
      isCustom: true,
      defaultUnit,
    }),
  )

  const ownByName = new Map(own.map((item) => [ingredientNameKey(item.name), item]))
  const ownByKey = new Map(own.map((item) => [item.key, item]))

  return {
    find(name) {
      for (const candidate of candidatesOf(name)) {
        const found = ownByName.get(candidate) ?? byAlias.get(candidate)

        if (found) return found
      }

      return null
    },
    get: (key) => (key ? (ownByKey.get(key) ?? byKey.get(key) ?? null) : null),
  }
}
