import type { IngredientBook } from './ingredients'
import { parseQuantity } from './quantity'
import type { NeedIngredient } from './shopping-need'

export const recipeNeeds = (
  ingredients: { name: string; quantity: string }[],
  book: IngredientBook,
) =>
  ingredients.map(({ name, quantity }): NeedIngredient => {
    const ingredient = book.find(name)
    const parsed = parseQuantity(quantity, ingredient?.defaultUnit)

    return {
      name,
      ingredientKey: ingredient?.key ?? null,
      quantity: parsed?.value ?? null,
      unit: parsed?.unit ?? null,
    }
  })
