import type { NewRecipe } from './ai/create-recipes'
import type { IngredientBook } from './ingredients'
import { type CheckedRecipe, checkNewRecipe } from './new-recipe'
import type { Shelf } from './pick-offer'
import type { Preferences } from './preferences'
import { recipeCost } from './recipe-cost'
import { recipeNeeds } from './recipe-needs'
import { isSameDish } from './same-dish'
import type { StockItem } from './shopping-need'
import { hasAtHome } from './similar-ingredients'
import { rejectionsOf } from './week'

type Home = { stock: StockItem[]; shelf: Shelf; maxCents: number | null }

type ChooseInput = {
  drafts: NewRecipe[]
  preferences: Preferences
  book: IngredientBook
  knownTitles: string[]
  home?: Home
}

export const mealBudget = ({ weeklyBudget, weekdays, meals }: Preferences) =>
  weeklyBudget && Math.round(weeklyBudget / (weekdays.length * meals.length))

function fitsHome(
  { servings, ingredients }: CheckedRecipe['input'],
  { stock, shelf, maxCents }: Home,
  people: number,
  book: IngredientBook,
) {
  const needs = recipeNeeds(ingredients, book)

  const keyOf = (item: { name: string; ingredientKey: string | null }) =>
    book.get(item.ingredientKey)?.key ?? book.find(item.name)?.key

  const owned = stock.map((item) => keyOf(item) ?? null)
  const usesStock = needs.some((need) => hasAtHome(need.ingredientKey, owned))

  if (!usesStock) return false

  return (
    maxCents === null || recipeCost(needs, people / servings, shelf, book, stock).cents <= maxCents
  )
}

export function chooseDrafts({ drafts, preferences, book, knownTitles, home }: ChooseInput) {
  const chosen: CheckedRecipe[] = []

  for (const draft of drafts) {
    const recipe = checkNewRecipe(draft)

    if (!recipe) continue

    const { title, ingredients, steps } = recipe.input
    const titles = [...knownTitles, ...chosen.map(({ input }) => input.title)]

    const candidate = {
      title,
      ingredients: ingredients.map(({ name }) => name),
      steps: steps.map(({ text }) => text),
    }

    if (titles.some((known) => isSameDish(title, known))) continue
    if (rejectionsOf(candidate, preferences, book).length) continue
    if (home && !fitsHome(recipe.input, home, preferences.people, book)) continue

    chosen.push(recipe)
  }

  return chosen
}
