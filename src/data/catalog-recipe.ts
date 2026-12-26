import type { Meal } from '@/lib/meals'
import type { Cuisine } from '@/lib/preferences'

export type CatalogRecipe = {
  slug: string
  group: string
  title: string
  minutes: number
  servings: number
  meals: Meal[]
  cuisine: Cuisine
  lunchbox: boolean
  ingredients: [name: string, quantity: string][]
  steps: string[]
  doneness?: string
  mistake?: string
  storage: string
  calories: number
  protein: number
  carbs: number
  fat: number
}
