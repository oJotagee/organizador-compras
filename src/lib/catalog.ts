import type { RecipeInput } from '@/app/(painel)/receitas/_components/recipe-schema'
import { BASIC_RECIPES } from '@/data/basic-recipes'
import type { CatalogRecipe } from '@/data/catalog-recipe'
import { EXPLORE_RECIPES } from '@/data/explore-recipes'
import { MEAL_RECIPES } from '@/data/meal-recipes'
import { PHOTO_CREDITS } from '@/data/photo-credits'
import { WEEKDAY_RECIPES } from '@/data/weekday-recipes'
import { UPLOADED_PHOTOS } from './photo-url'
import type { Candidate } from './week'

export const CATALOG: CatalogRecipe[] = [
  ...BASIC_RECIPES,
  ...WEEKDAY_RECIPES,
  ...MEAL_RECIPES,
  ...EXPLORE_RECIPES,
]

export const CATALOG_PREFIX = 'catalogo:'

export const getCatalogRecipe = (slug: string) =>
  CATALOG.find((recipe) => recipe.slug === slug) ?? null

export const catalogPhoto = (slug: string) =>
  Object.hasOwn(PHOTO_CREDITS, slug)
    ? (PHOTO_CREDITS[slug].photo ?? `/receitas/${slug}.webp`)
    : null

export const catalogCredit = (slug: string) => PHOTO_CREDITS[slug] ?? null

export function catalogPhotoCredit(slug: string) {
  const credit = catalogCredit(slug)

  return credit && `Foto de ${credit.author}, ${credit.license}`
}

type StoredPhoto = { submissionId: string; photoUrl: string | null }

export function withCurrentPhoto<T extends StoredPhoto>(recipe: T): T {
  const { submissionId, photoUrl } = recipe

  if (!submissionId.startsWith(CATALOG_PREFIX)) return recipe

  if (photoUrl?.startsWith(UPLOADED_PHOTOS)) return recipe

  const slug = submissionId.slice(CATALOG_PREFIX.length)
  const current = catalogPhoto(slug)

  return current ? { ...recipe, photoUrl: current, photoCredit: catalogPhotoCredit(slug) } : recipe
}

export const toCandidate = (recipe: CatalogRecipe): Candidate => ({
  ref: `${CATALOG_PREFIX}${recipe.slug}`,
  title: recipe.title,
  source: 'CATALOG',
  meals: recipe.meals,
  lunchbox: recipe.lunchbox,
  minutes: recipe.minutes,
  protein: recipe.protein,
  cuisine: recipe.cuisine,
  ingredients: recipe.ingredients.map(([name]) => name),
  steps: recipe.steps,
})

const notesOf = ({ doneness, mistake, storage }: CatalogRecipe) =>
  [
    doneness && `Ponto certo: ${doneness}`,
    mistake && `Erro comum: ${mistake}`,
    `Como guardar: ${storage}`,
  ]
    .filter(Boolean)
    .join('\n')

export function toCatalogInput(recipe: CatalogRecipe): RecipeInput {
  const { slug, title, minutes, servings, meals, lunchbox, calories, protein, carbs, fat } = recipe

  return {
    submissionId: `${CATALOG_PREFIX}${slug}`,
    title,
    minutes,
    servings,
    meals,
    lunchbox,
    calories,
    protein,
    carbs,
    fat,
    photoUrl: catalogPhoto(slug),
    sourceType: 'CATALOG',
    sourceUrl: null,
    author: null,
    folderId: null,
    notes: notesOf(recipe),
    ingredients: recipe.ingredients.map(([name, quantity]) => ({ name, quantity })),
    steps: recipe.steps.map((text) => ({ text })),
  }
}
