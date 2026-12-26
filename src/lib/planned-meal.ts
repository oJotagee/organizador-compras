import { z } from 'zod'
import { MEAL_VALUES } from './meals'

export const planMealSchema = z.object({
  date: z.iso.date(),
  meal: z.enum(MEAL_VALUES),
  recipeId: z.string().min(1).max(40),
  force: z.boolean(),
})

export type PlanMealInput = z.infer<typeof planMealSchema>

export const toDate = (date: string) => new Date(`${date}T00:00:00Z`)

export const fromDate = (date: Date) => date.toISOString().slice(0, 10)

export const NOT_PREPARED = { preparations: { none: { undoneAt: null } } }

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', timeZone: 'UTC' })
const shortWeekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' })

export function dayLabels(date: string, today: string) {
  const name = weekday.format(toDate(date))

  return {
    short: shortWeekday.format(toDate(date)).replace('.', ''),
    number: Number(date.slice(8)),
    long: date === today ? 'Hoje' : name[0].toUpperCase() + name.slice(1),
  }
}
