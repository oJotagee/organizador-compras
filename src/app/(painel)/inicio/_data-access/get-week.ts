import 'server-only'
import { withCurrentPhoto } from '@/lib/catalog'
import { requireUserId } from '@/lib/current-user'
import { todayInSaoPaulo } from '@/lib/expiry'
import { loadShelf } from '@/lib/load-shelf'
import { loadShoppingList } from '@/lib/load-shopping-list'
import { MEAL_VALUES } from '@/lib/meals'
import { fromDate, toDate } from '@/lib/planned-meal'
import { prisma } from '@/lib/prisma'
import { recipeCost } from '@/lib/recipe-cost'
import { isLeftover, rejectionsOf, weekdayOf, weekFrom } from '@/lib/week'

type Slot = Parameters<typeof isLeftover>[0]

export async function getWeek() {
  const userId = await requireUserId()
  const today = todayInSaoPaulo(new Date())
  const days = weekFrom(today)

  const [{ preferences, book, shelf }, shopping, planned, recipes] = await Promise.all([
    loadShelf(userId),
    loadShoppingList(userId),
    prisma.plannedMeal.findMany({
      where: { userId, date: { gte: toDate(days[0]), lte: toDate(days[6]) } },
      select: {
        id: true,
        date: true,
        meal: true,
        servings: true,
        pinned: true,
        preparations: { where: { undoneAt: null }, select: { id: true }, take: 1 },
        recipe: {
          select: {
            id: true,
            title: true,
            photoUrl: true,
            submissionId: true,
            minutes: true,
            servings: true,
            ingredients: {
              select: { name: true, ingredientKey: true, quantity: true, unit: true },
            },
            steps: { select: { text: true } },
          },
        },
      },
    }),
    prisma.recipe.findMany({
      where: { userId, inLibrary: true },
      orderBy: { title: 'asc' },
      select: { id: true, title: true, photoUrl: true, submissionId: true },
    }),
  ])

  if (!preferences) return null

  const sameDish = (row: (typeof planned)[number], isPair: (other: Slot) => boolean) =>
    planned.some(
      (other) =>
        other.recipe.id === row.recipe.id &&
        isPair({ date: fromDate(other.date), meal: other.meal }),
    )

  const week = days.map((date) => {
    const meals = planned.filter((row) => fromDate(row.date) === date)
    const wanted = preferences.weekdays.includes(weekdayOf(date)) ? preferences.meals : []

    return {
      date,
      slots: MEAL_VALUES.filter(
        (meal) => wanted.includes(meal) || meals.some((row) => row.meal === meal),
      ).map((meal) => {
        const row = meals.find((item) => item.meal === meal)

        if (!row) return { meal, planned: null }

        const { ingredients, steps, servings, ...recipe } = row.recipe

        const amounts = ingredients.map((item) => ({
          ...item,
          quantity: item.quantity?.toNumber() ?? null,
        }))

        return {
          meal,
          planned: {
            id: row.id,
            servings: row.servings,
            pinned: row.pinned,
            isLeftover: sameDish(row, (other) => isLeftover({ date, meal }, other)),
            feedsLunch: sameDish(row, (other) => isLeftover(other, { date, meal })),
            preparationId: row.preparations[0]?.id ?? null,
            recipe: withCurrentPhoto(recipe),
            cost: recipeCost(amounts, row.servings / servings, shelf, book),
            reasons: rejectionsOf(
              {
                title: recipe.title,
                ingredients: ingredients.map(({ name }) => name),
                steps: steps.map(({ text }) => text),
              },
              preferences,
              book,
            ),
          },
        }
      }),
    }
  })

  const replaceable = planned.filter((row) => !row.pinned && !row.preparations.length).length

  const { spent, toBuy, missing } = shopping

  return {
    today,
    week,
    recipes: recipes.map(withCurrentPhoto),
    planned: planned.length,
    replaceable,
    budget: { limit: preferences.weeklyBudget, spent, toBuy, missing },
  }
}

export type Week = NonNullable<Awaited<ReturnType<typeof getWeek>>>

export type WeekSlot = Week['week'][number]['slots'][number]

export type Budget = Week['budget']

export type LibraryRecipe = Week['recipes'][number]
