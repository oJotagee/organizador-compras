import Link from 'next/link'
import { dayLabels } from '@/lib/planned-meal'
import { cn } from '@/lib/utils'

type DayStripProps = { days: string[]; selected: string; today: string }

export function DayStrip({ days, selected, today }: DayStripProps) {
  return (
    <nav aria-label="Dias da semana" className="mt-5 grid grid-cols-7 gap-1 md:max-w-xl md:gap-2">
      {days.map((date) => {
        const { short, number, long } = dayLabels(date, today)
        const isSelected = date === selected

        return (
          <Link
            key={date}
            href={`/inicio?dia=${date}`}
            scroll={false}
            aria-current={isSelected ? 'date' : undefined}
            aria-label={`${long}, dia ${number}`}
            className={cn(
              'grid min-h-16 content-center justify-items-center rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
              isSelected ? 'bg-primary text-primary-foreground' : 'bg-card',
            )}
          >
            <span className="text-[0.8125rem]">{short}</span>
            <span className="text-lg font-semibold tabular-nums">{number}</span>
          </Link>
        )
      })}
    </nav>
  )
}
