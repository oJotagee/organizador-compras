import 'server-only'

import type { ActionResult } from './action-result'
import { getCurrentUser } from './current-user'

export async function runAction<T = undefined>(
  work: (userId: string) => Promise<ActionResult<T>>,
  failure: string,
): Promise<ActionResult<T>> {
  try {
    const user = await getCurrentUser()

    if (!user) return { error: 'Sua sessão terminou. Entre de novo.' }

    return await work(user.id)
  } catch (error) {
    console.error(failure, error instanceof Error ? error.name : 'erro desconhecido')

    return { error: failure }
  }
}
