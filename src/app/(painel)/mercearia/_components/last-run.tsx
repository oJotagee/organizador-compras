import Link from 'next/link'
import { shortDate } from '@/lib/expiry'
import { getLastRun } from '../_data-access/get-price-run'

export async function LastRun() {
  const run = await getLastRun()

  if (!run) {
    return (
      <p className="text-sm text-muted-foreground">
        A verificação semanal ainda não rodou. No computador, use <code>bun run precos</code>.
      </p>
    )
  }

  const hasFailed = run.report.markets.some(({ failures }) => failures.length > 0)

  return (
    <p className="text-sm text-muted-foreground">
      <Link
        href="/mercearia/precos"
        className="inline-flex min-h-11 items-center text-foreground underline underline-offset-3"
      >
        Preços atualizados em {shortDate(run.finishedAt)}
      </Link>
      {run.isLate && <span className="block">Faz mais de 8 dias. Rode bun run precos.</span>}
      {hasFailed && <span className="block">Parte dos preços não foi lida.</span>}
    </p>
  )
}
