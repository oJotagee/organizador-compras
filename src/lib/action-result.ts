export type ActionResult<T = undefined> = { data?: T; error?: string }

export async function unwrap<T>(promise: Promise<ActionResult<T>>) {
  const result = await promise.catch(() => ({
    data: undefined,
    error: 'Sem conexão com o servidor. Tente de novo.',
  }))

  if (result.error) throw new Error(result.error)

  return result.data as T
}
