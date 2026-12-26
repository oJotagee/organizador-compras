import type { Metadata } from 'next'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'
import { mealLabel } from '@/lib/meals'
import { dayLabels } from '@/lib/planned-meal'
import { costLabel } from '@/lib/recipe-cost'
import { PageContainer } from '../_components/page-container'
import { BudgetBar } from './_components/budget-bar'
import { DayStrip } from './_components/day-strip'
import { ExpensiveMeals } from './_components/expensive-meals'
import { GenerateButton } from './_components/generate-button'
import { MealSlot } from './_components/meal-slot'
import { getWeek } from './_data-access/get-week'

export const metadata: Metadata = { title: 'Início' }

export const maxDuration = 180

export default async function HomePage({ searchParams }: PageProps<'/inicio'>) {
  const [data, { dia }] = await Promise.all([getWeek(), searchParams])

  if (!data) {
    return (
      <PageContainer>
        <h1 className="text-3xl font-bold tracking-tight">Sua semana</h1>
        <Empty className="mt-10">
          <EmptyHeader>
            <EmptyTitle>Primeiro, suas preferências</EmptyTitle>
            <EmptyDescription>
              Alergias, o que evitar, dias e refeições. Leva uns 2 minutos.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Link href="/preferencias" className={buttonVariants({ size: 'lg' })}>
              Preencher preferências
            </Link>
          </EmptyContent>
        </Empty>
      </PageContainer>
    )
  }

  const { today, week, recipes, planned, replaceable, budget } = data
  const day = week.find(({ date }) => date === dia) ?? week[0]
  const { long, number } = dayLabels(day.date, today)
  const isOver = budget.limit !== null && budget.spent + budget.toBuy > budget.limit

  const expensive = week
    .flatMap(({ date, slots }) =>
      slots.flatMap(({ meal, planned: item }) => (item ? [{ date, meal, item }] : [])),
    )
    .filter(
      ({ item }) => !item.pinned && !item.preparationId && !item.isLeftover && item.cost.cents > 0,
    )
    .toSorted((a, b) => b.item.cost.cents - a.item.cost.cents)
    .slice(0, 3)
    .map(({ date, meal, item }) => ({
      id: item.id,
      title: item.recipe.title,
      detail: `${dayLabels(date, today).long}, ${mealLabel(meal).toLowerCase()}, ${costLabel(item.cost)}`,
    }))

  return (
    <PageContainer>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Sua semana</h1>
        {planned > 0 && <GenerateButton planned={planned} replaceable={replaceable} />}
      </header>
      {planned > 0 ? (
        <>
          <BudgetBar budget={budget} />
          {isOver && expensive.length > 0 && <ExpensiveMeals meals={expensive} />}
          <DayStrip days={week.map(({ date }) => date)} selected={day.date} today={today} />
          <section className="mt-7 max-w-2xl">
            <h2 className="text-xl font-semibold tracking-tight">
              {long}, dia {number}
            </h2>
            {day.slots.length ? (
              <ul>
                {day.slots.map((slot) => (
                  <MealSlot
                    key={`${day.date}-${slot.meal}`}
                    date={day.date}
                    slot={slot}
                    recipes={recipes}
                    submissionId={crypto.randomUUID()}
                  />
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-muted-foreground">
                Sem refeições neste dia. Mude os dias em{' '}
                <Link href="/preferencias" className="text-foreground underline underline-offset-3">
                  Preferências
                </Link>
                .
              </p>
            )}
          </section>
        </>
      ) : (
        <Empty className="mt-10">
          <EmptyHeader>
            <EmptyTitle>Nada planejado para os próximos 7 dias</EmptyTitle>
            <EmptyDescription>
              Receitas de até 45 minutos, dentro do seu orçamento quando dá. O jantar de domingo a
              quinta já rende a marmita do dia seguinte.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <GenerateButton planned={0} replaceable={0} />
          </EmptyContent>
        </Empty>
      )}
    </PageContainer>
  )
}
