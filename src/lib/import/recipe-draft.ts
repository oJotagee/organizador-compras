import type { Meal } from '../meals'

export type RecipeDraft = {
  title: string
  servings: number | null
  minutes: number | null
  calories: number | null
  protein: number | null
  carbs: number | null
  fat: number | null
  lunchbox: boolean
  meals: Meal[]
  ingredients: { name: string; quantity: string }[]
  steps: { text: string }[]
}

export type ImportedRecipe = RecipeDraft & {
  photoUrl: string | null
  sourceType: 'SOCIAL' | 'SITE' | 'TEXT' | 'PHOTO'
  sourceUrl: string | null
  author: string | null
}

const clip = (text: string, max: number) => text.trim().slice(0, max)

const whole = (value: number | null, min: number, max: number) => {
  const rounded = value === null ? Number.NaN : Math.round(value)

  return rounded >= min && rounded <= max ? rounded : null
}

export function cleanDraft(draft: RecipeDraft): RecipeDraft {
  return {
    title: clip(draft.title, 120),
    servings: whole(draft.servings, 1, 50),
    minutes: whole(draft.minutes, 1, 1440),
    calories: whole(draft.calories, 0, 9999),
    protein: whole(draft.protein, 0, 9999),
    carbs: whole(draft.carbs, 0, 9999),
    fat: whole(draft.fat, 0, 9999),
    lunchbox: draft.lunchbox,
    meals: [...new Set(draft.meals)],
    ingredients: draft.ingredients
      .map(({ name, quantity }) => ({ name: clip(name, 120), quantity: clip(quantity, 60) }))
      .filter(({ name }) => name)
      .slice(0, 80),
    steps: draft.steps
      .map(({ text }) => ({ text: clip(text, 2000) }))
      .filter(({ text }) => text)
      .slice(0, 60),
  }
}
