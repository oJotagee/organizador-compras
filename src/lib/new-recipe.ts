import { type RecipeInput, recipeSchema } from '@/app/(painel)/receitas/_components/recipe-schema'
import type { NewRecipe } from './ai/create-recipes'
import { MAX_MINUTES } from './week'

const MAX_INGREDIENTS = 8

export type CheckedRecipe = { input: RecipeInput; photoQuery: string }

export function checkNewRecipe({ photoQuery, ...draft }: NewRecipe): CheckedRecipe | null {
  const parsed = recipeSchema.safeParse({
    ...draft,
    submissionId: crypto.randomUUID(),
    photoUrl: null,
    sourceType: 'AI',
    sourceUrl: null,
    author: null,
    folderId: null,
    notes: null,
  })

  if ((draft.minutes ?? 0) > MAX_MINUTES || draft.ingredients.length > MAX_INGREDIENTS) return null

  return parsed.success ? { input: parsed.data, photoQuery } : null
}
