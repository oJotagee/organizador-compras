import { parseNumber } from '../quantity'
import { findTags, toPlainText } from './html'
import { cleanDraft, type RecipeDraft } from './recipe-draft'
import { splitIngredient } from './split-ingredient'

type Json = Record<string, unknown>

const isObject = (value: unknown): value is Json => typeof value === 'object' && value !== null

const toList = (value: unknown) => (Array.isArray(value) ? value : value ? [value] : [])

const toText = (value: unknown) => (typeof value === 'string' ? toPlainText(value) : '')

function toNumber(value: unknown) {
  const match = String(toList(value)[0] ?? '').match(/\d+(?:[.,]\d+)*/)

  return match ? parseNumber(match[0]) : null
}

function toMinutes(value: unknown) {
  const match =
    typeof value === 'string' ? value.match(/^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/) : null

  if (!match) return null

  const [, days = 0, hours = 0, minutes = 0] = match

  return Number(days) * 1440 + Number(hours) * 60 + Number(minutes) || null
}

function findRecipe(value: unknown, depth = 0): Json | null {
  if (depth > 6) return null

  if (Array.isArray(value)) {
    for (const entry of value) {
      const found = findRecipe(entry, depth + 1)

      if (found) return found
    }

    return null
  }

  if (!isObject(value)) return null

  if (toList(value['@type']).includes('Recipe')) return value

  return findRecipe(value['@graph'], depth + 1) ?? findRecipe(value.mainEntity, depth + 1)
}

function toSteps(value: unknown): string[] {
  return toList(value).flatMap((entry) => {
    if (typeof entry === 'string') return toPlainText(entry).split('\n')

    if (!isObject(entry)) return []

    return entry.itemListElement
      ? toSteps(entry.itemListElement)
      : [toText(entry.text ?? entry.name)]
  })
}

function firstUrl(value: unknown): string | null {
  const [first] = toList(value)

  if (typeof first === 'string') return first

  return isObject(first) ? firstUrl(first.url) : null
}

export function readStructuredRecipe(html: string) {
  for (const { tag, content } of findTags(html, 'script')) {
    if (!/application\/ld\+json/i.test(tag)) continue

    try {
      const recipe = findRecipe(JSON.parse(content))

      if (recipe) return recipe
    } catch {}
  }

  return null
}

export function structuredDetails(recipe: Json) {
  const [author] = toList(recipe.author)

  return {
    imageUrl: firstUrl(recipe.image),
    author: toText(isObject(author) ? author.name : author) || null,
  }
}

export function toDraft(recipe: Json): RecipeDraft | null {
  const nutrition = isObject(recipe.nutrition) ? recipe.nutrition : {}

  const draft = cleanDraft({
    title: toText(recipe.name),
    servings: toNumber(recipe.recipeYield),
    minutes: toMinutes(recipe.totalTime),
    calories: toNumber(nutrition.calories),
    protein: toNumber(nutrition.proteinContent),
    carbs: toNumber(nutrition.carbohydrateContent),
    fat: toNumber(nutrition.fatContent),
    lunchbox: false,
    meals: ['LUNCH', 'DINNER'],
    ingredients: toList(recipe.recipeIngredient).map((entry) => splitIngredient(toText(entry))),
    steps: toSteps(recipe.recipeInstructions).map((text) => ({ text })),
  })

  return draft.title && draft.ingredients.length && draft.steps.length ? draft : null
}
