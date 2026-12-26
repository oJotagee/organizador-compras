import type { Shopping } from '../_data-access/get-shopping'
import { ShoppingRow } from './shopping-row'

export function ShoppingSections({ title, sections }: Shopping['groups'][number]) {
  const Heading = title ? 'h3' : 'h2'

  return (
    <>
      {title && <h2 className="mb-4 text-2xl font-bold tracking-tight">{title}</h2>}
      {sections.map(({ label, lines }) => (
        <section key={label} className="mb-7">
          <header className="mb-1 flex items-baseline justify-between">
            <Heading className="text-lg font-semibold tracking-tight">{label}</Heading>
            <span className="text-sm text-muted-foreground">{lines.length}</span>
          </header>
          <ul>
            {lines.map((line) => (
              <ShoppingRow key={line.key} line={line} />
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
