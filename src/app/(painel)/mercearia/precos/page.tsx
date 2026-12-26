import type { Metadata } from 'next'
import { shortDate } from '@/lib/expiry'
import { marketLabel } from '@/lib/markets/market'
import { formatMoney } from '@/lib/money'
import type { PriceReport } from '@/lib/price-report'
import { BackHeader } from '../../_components/back-header'
import { PageContainer } from '../../_components/page-container'
import { getCheapest, getLastRun } from '../_data-access/get-price-run'

export const metadata: Metadata = { title: 'Análise dos preços' }

const LIMIT = 20

function Changes({ title, changes }: { title: string; changes: PriceReport['up'] }) {
  if (!changes.length) return null

  return (
    <section>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <ul>
        {changes.slice(0, LIMIT).map(({ name, market, before, after }) => (
          <li
            key={`${market}-${name}`}
            className="flex justify-between gap-4 border-b py-3 last:border-b-0"
          >
            <span className="min-w-0">
              <span className="block font-medium break-words">{name}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">
                {marketLabel(market)}
              </span>
            </span>
            <span className="shrink-0 text-right tabular-nums">
              <span className="block font-semibold">{formatMoney(after)}</span>
              <span className="block text-[0.8125rem] text-muted-foreground">
                antes {formatMoney(before)}
              </span>
            </span>
          </li>
        ))}
      </ul>
      {changes.length > LIMIT && (
        <p className="mt-2 text-sm text-muted-foreground">E mais {changes.length - LIMIT}.</p>
      )}
    </section>
  )
}

export default async function PricesPage() {
  const [run, cheapest] = await Promise.all([getLastRun(), getCheapest()])

  return (
    <PageContainer>
      <BackHeader title="Análise dos preços" href="/mercearia" label="Voltar para a lista" />
      <div className="grid max-w-2xl gap-9">
        {run ? (
          <>
            <section>
              <h2 className="text-lg font-semibold tracking-tight">
                Verificação de {shortDate(run.finishedAt)}
              </h2>
              <ul>
                {run.report.markets.map(({ market, count, failures }) => (
                  <li key={market} className="border-b py-3 last:border-b-0">
                    <p className="flex justify-between gap-4">
                      <span className="font-medium">{marketLabel(market)}</span>
                      <span>{count} preços</span>
                    </p>
                    {failures.length > 0 && (
                      <p className="mt-1 text-[0.8125rem] text-muted-foreground">
                        {failures.slice(0, 5).join('. ')}
                        {failures.length > 5 && ` e mais ${failures.length - 5}`}. Os preços
                        anteriores continuam valendo.
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
            <Changes title="Subiram mais de 10%" changes={run.report.up} />
            <Changes title="Baixaram mais de 10%" changes={run.report.down} />
          </>
        ) : (
          <p>
            A verificação semanal ainda não rodou. No computador, use <code>bun run precos</code>.
          </p>
        )}
        {cheapest.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold tracking-tight">
              Onde sai mais barato, pela sua lista
            </h2>
            <ul>
              {cheapest.map(({ key, name, prices: [best, ...others] }) => (
                <li key={key} className="flex justify-between gap-4 border-b py-3 last:border-b-0">
                  <span className="min-w-0 font-medium break-words">{name}</span>
                  <span className="shrink-0 text-right tabular-nums">
                    <span className="block font-semibold text-price">
                      {best.label} {formatMoney(best.cents)}
                    </span>
                    {others.map(({ label, cents }) => (
                      <span key={label} className="block text-[0.8125rem] text-muted-foreground">
                        {label} {formatMoney(cents)}
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </PageContainer>
  )
}
