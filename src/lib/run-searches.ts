import { ImportError } from './import/safe-fetch'
import type { MarketProduct } from './markets/market'
import type { Search } from './markets/search'

const REFUSED = [401, 403, 429]

const MAX_FAILURES = 3

type Outcome = { count: number; failures: string[] }

export async function runSearches(
  searches: Search[],
  save: (search: Search, products: MarketProduct[]) => Promise<number>,
  wait: () => Promise<unknown>,
): Promise<Outcome> {
  const outcome: Outcome = { count: 0, failures: [] }

  let failedInRow = 0

  for (const [index, search] of searches.entries()) {
    if (index) await wait()

    try {
      const products = await search.run()

      outcome.count += await save(search, products)

      failedInRow = 0
    } catch (error) {
      failedInRow++

      const isRefused = error instanceof ImportError && REFUSED.includes(error.status ?? 0)

      if (isRefused)
        return { ...outcome, failures: [...outcome.failures, 'O site recusou a consulta'] }

      outcome.failures.push(`Falhou em ${search.label}`)

      if (failedInRow === MAX_FAILURES) {
        return { ...outcome, failures: [...outcome.failures, 'Parei depois de 3 falhas seguidas'] }
      }
    }
  }

  return outcome
}
