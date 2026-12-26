import 'server-only'
import { requireUserId } from '@/lib/current-user'
import { loadCustomIngredients } from '@/lib/custom-ingredients'

export async function getCustomIngredients() {
  return loadCustomIngredients(await requireUserId())
}
