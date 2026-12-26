export const MEALS = [
  { value: 'BREAKFAST', label: 'Café da manhã' },
  { value: 'LUNCH', label: 'Almoço' },
  { value: 'SNACK', label: 'Lanche' },
  { value: 'DINNER', label: 'Jantar' },
] as const

export type Meal = (typeof MEALS)[number]['value']

export const MEAL_VALUES = MEALS.map(({ value }) => value) as [Meal, ...Meal[]]

export const mealLabel = (meal: Meal) => MEALS.find(({ value }) => value === meal)?.label ?? ''
