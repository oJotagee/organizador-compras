'use client'

import { useSearchParams } from 'next/navigation'
import { Fragment, type ReactNode } from 'react'

import { dayLabels } from '@/lib/planned-meal'
import { cn } from '@/lib/utils'

type DayStripProps = { days: { date: string; meals: ReactNode }[]; today: string }

export function DayStrip({ days, today }: DayStripProps) {
  const wanted = useSearchParams().get('dia')
  const selected = days.find(({ date }) => date === wanted) ?? days[0]
  const { long, number } = dayLabels(selected.date, today)

  return (
    <>
      <nav aria-label="Dias da semana" className="mt-5 grid grid-cols-7 gap-1 md:max-w-xl md:gap-2">
        {days.map(({ date }) => {
          const { short, number, long } = dayLabels(date, today)
          const isSelected = date === selected.date

          return (
            <button
              key={date}
              type="button"
              onClick={() => window.history.replaceState(null, '', `/inicio?dia=${date}`)}
              aria-current={isSelected ? 'date' : undefined}
              aria-label={`${long}, dia ${number}`}
              className={cn(
                'grid min-h-16 content-center justify-items-center rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                isSelected ? 'bg-primary text-primary-foreground' : 'bg-card',
              )}
            >
              <span className="text-[0.8125rem]">{short}</span>
              <span className="text-lg font-semibold tabular-nums">{number}</span>
            </button>
          )
        })}
      </nav>
      <section className="mt-7 max-w-2xl">
        <h2 className="text-xl font-semibold tracking-tight">
          {long}, dia {number}
        </h2>
        <Fragment key={selected.date}>{selected.meals}</Fragment>
      </section>
    </>
  )
}
