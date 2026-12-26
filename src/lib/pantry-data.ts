import type { PantryInput } from '@/app/(painel)/mercearia/_components/pantry-schema'

import type { IngredientBook } from './ingredients'
import { formatQuantity, parseQuantity } from './quantity'

export function toPantryData(
  { name, quantity: text, expiresAt }: PantryInput,
  book: IngredientBook,
) {
  const ingredient = book.find(name)
  const quantity = parseQuantity(text, ingredient?.defaultUnit)

  const onlyNumber = quantity && /^[\d.,/\s]+$/.test(text)

  return {
    name,
    ingredientKey: ingredient?.key ?? null,
    quantity: quantity?.value ?? null,
    unit: quantity?.unit ?? null,
    quantityText: onlyNumber ? formatQuantity(quantity) : text || null,
    expiresAt: expiresAt ? new Date(`${expiresAt}T00:00:00Z`) : null,
  }
}
