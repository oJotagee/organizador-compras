import { SECTION_OF, SECTIONS } from '@/data/ingredient-sections'

import { INGREDIENT_CATALOG } from './ingredient-catalog'
import type { CustomIngredient } from './ingredients'
import { normalizeText } from './text'

export type IngredientOption = { name: string; photo: string | null; search: string }

const toSearch = (text: string) => normalizeText(text).replace(/-/g, ' ')

const byName = (a: IngredientOption, b: IngredientOption) => a.name.localeCompare(b.name, 'pt-BR')

const CATALOG_GROUPS = SECTIONS.map(({ value, label }) => ({
  label: label as string,
  items: INGREDIENT_CATALOG.filter(([key]) => SECTION_OF.get(key) === value)
    .map(
      ([key, name, hasPhoto, aliases]): IngredientOption => ({
        name,
        photo: hasPhoto ? `/ingredientes/${key}.webp` : null,
        search: toSearch([name, ...aliases].join(' | ')),
      }),
    )
    .toSorted(byName),
})).filter(({ items }) => items.length > 0)

export function ingredientOptions(custom: CustomIngredient[]) {
  const own = custom.map(({ name, photoUrl }) => ({
    name,
    photo: photoUrl,
    search: toSearch(name),
  }))

  return own.length
    ? [{ label: 'Seus ingredientes', items: own.toSorted(byName) }, ...CATALOG_GROUPS]
    : CATALOG_GROUPS
}

export const matchesOption = ({ search }: IngredientOption, query: string) =>
  toSearch(query)
    .split(/\s+/)
    .every((word) => search.includes(word))
