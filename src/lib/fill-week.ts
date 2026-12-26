import type { AiClient } from './ai/client'
import { createRecipes } from './ai/create-recipes'
import { mealBudget } from './choose-drafts'
import type { IngredientBook } from './ingredients'
import { mealLabel } from './meals'
import { type CheckedRecipe, checkNewRecipe } from './new-recipe'
import type { Preferences } from './preferences'
import { recipeNeeds } from './recipe-needs'
import { isSameDish } from './same-dish'
import {
  type Candidate,
  type EmptySlot,
  needsLunchbox,
  planWeek,
  rejectionsOf,
  type Slot,
} from './week'
import type { WeekPrice } from './week-price'

const MAX_ATTEMPTS = 2
const MAX_NEW = 8

type FillInput = Omit<
  Parameters<typeof planWeek>[0],
  'preferences' | 'book' | 'budget' | 'open'
> & {
  preferences: Preferences
  book: IngredientBook
  pantry: string[]
  pricing?: WeekPrice & { limit: number }
  client?: AiClient
}

const describe = (slot: EmptySlot) =>
  needsLunchbox(slot) ? 'Almoço em marmita' : mealLabel(slot.meal)

export async function fillWeek({ pantry, client, pricing, ...rest }: FillInput) {
  const input = { ...rest, budget: pricing }
  const maxCents = pricing ? mealBudget(rest.preferences) : null
  const created = new Map<string, CheckedRecipe>()
  const candidates: Candidate[] = [...input.candidates]

  let plan: { slots: Slot[]; missing: EmptySlot[] } = planWeek(input)

  for (let attempt = 0; attempt < MAX_ATTEMPTS && plan.missing.length; attempt += 1) {
    try {
      const drafts = await createRecipes(
        {
          requests: plan.missing.slice(0, MAX_NEW).map(describe),
          preferences: input.preferences,
          pantry,
          knownTitles: candidates.map(({ title }) => title).slice(0, 150),
          maxCents,
        },
        client,
      )

      for (const draft of drafts) {
        const checked = checkNewRecipe(draft)

        if (!checked) continue

        const { title, meals, lunchbox, minutes, protein, servings, ingredients, submissionId } =
          checked.input

        if (candidates.some((known) => isSameDish(title, known.title))) continue

        const candidate: Candidate = {
          ref: submissionId,
          title,
          source: 'AI',
          meals,
          lunchbox,
          minutes,
          protein,
          cuisine: null,
          ingredients: ingredients.map(({ name }) => name),
          steps: checked.input.steps.map(({ text }) => text),
        }

        if (rejectionsOf(candidate, input.preferences, input.book).length) continue

        pricing?.add(submissionId, { servings, ingredients: recipeNeeds(ingredients, input.book) })

        if (pricing && maxCents !== null && pricing.mealCents(submissionId) > maxCents) continue

        created.set(submissionId, checked)
        candidates.push(candidate)
      }
    } catch (error) {
      console.error('IA indisponível', error instanceof Error ? error.name : 'erro desconhecido')
      break
    }

    plan = planWeek({ ...input, candidates })
  }

  const used = new Set(plan.slots.map(({ ref }) => ref))

  return {
    ...plan,
    created: [...created.values()].filter(({ input }) => used.has(input.submissionId)),
  }
}
