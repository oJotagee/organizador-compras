import { safeFetch } from '../import/safe-fetch'

export async function fetchJson(url: string): Promise<unknown> {
  const { body } = await safeFetch(url)

  return JSON.parse(new TextDecoder().decode(body))
}
