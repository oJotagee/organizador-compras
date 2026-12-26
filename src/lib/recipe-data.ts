import type { RecipeInput } from '@/app/(painel)/receitas/_components/recipe-schema'

import type { IngredientBook } from './ingredients'
import { parseQuantity } from './quantity'

export function toRecipeData({ ingredients, steps, ...recipe }: RecipeInput, book: IngredientBook) {
  return {
    recipe,
    ingredients: ingredients.map(({ name, quantity: originalText }, position) => {
      const ingredient = book.find(name)
      const quantity = parseQuantity(originalText, ingredient?.defaultUnit)

      return {
        position,
        name,
        ingredientKey: ingredient?.key ?? null,
        quantity: quantity?.value ?? null,
        unit: quantity?.unit ?? null,
        originalText,
      }
    }),
    steps: steps.map(({ text }, position) => ({ position, text })),
  }
}
