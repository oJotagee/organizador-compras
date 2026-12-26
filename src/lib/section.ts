import { SECTION_OF, type Section } from '@/data/ingredient-sections'
import { allergensInText } from './allergens'
import type { Ingredient } from './ingredients'

const SEAFOOD = ['FISH', 'SHELLFISH'] as const

export function sectionOf(name: string, ingredient: Ingredient | null): Section {
  const known = ingredient && SECTION_OF.get(ingredient.key)

  if (known) return known

  const contains = [...(ingredient?.contains ?? []), ...allergensInText(name)]

  return SEAFOOD.some((allergen) => contains.includes(allergen)) ? 'PEIXES' : 'OUTROS'
}
