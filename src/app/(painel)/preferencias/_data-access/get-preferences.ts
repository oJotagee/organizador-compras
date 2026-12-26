import 'server-only'
import { requireUserId } from '@/lib/current-user'
import { loadPreferences } from '@/lib/load-preferences'

export async function getPreferences() {
  return loadPreferences(await requireUserId())
}
