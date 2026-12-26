import 'server-only'
import { CATALOG, CATALOG_PREFIX, toCandidate } from './catalog'
import { loadIngredientBook } from './custom-ingredients'
import { prisma } from './prisma'
import { parseQuantity } from './quantity'
import type { NeedIngredient } from './shopping-need'
import type { Candidate } from './week'

type Stored = { id: string; submissionId: string; sourceType: string; inLibrary: boolean }

export type Portions = { servings: number; ingredients: NeedIngredient[] }

export const refOf = ({ id, submissionId, sourceType, inLibrary }: Stored) =>
  sourceType === 'CATALOG' && !inLibrary ? submissionId : id

export async function loadCandidates(userId: string) {
  const [book, recipes] = await Promise.all([
    loadIngredientBook(userId),
    prisma.recipe.findMany({
      where: { userId },
      select: {
        id: true,
        title: true,
        submissionId: true,
        sourceType: true,
        inLibrary: true,
        meals: true,
        lunchbox: true,
        minutes: true,
        protein: true,
        servings: true,
        ingredients: {
          select: { name: true, ingredientKey: true, quantity: true, unit: true },
        },
        steps: { select: { text: true } },
      },
    }),
  ])

  const own = recipes
    .filter(({ inLibrary, sourceType }) => inLibrary || sourceType !== 'CATALOG')
    .map(
      (recipe): Candidate => ({
        ref: recipe.id,
        title: recipe.title,
        source: recipe.inLibrary ? 'LIBRARY' : 'AI',
        meals: recipe.meals,
        lunchbox: recipe.lunchbox,
        minutes: recipe.minutes,
        protein: recipe.protein,
        cuisine: null,
        ingredients: recipe.ingredients.map(({ name }) => name),
        steps: recipe.steps.map(({ text }) => text),
      }),
    )

  const saved = new Set(
    recipes.filter(({ inLibrary }) => inLibrary).map(({ submissionId }) => submissionId),
  )

  const catalog = CATALOG.filter(({ slug }) => !saved.has(`${CATALOG_PREFIX}${slug}`))

  const portions = new Map<string, Portions>([
    ...recipes.map(({ id, servings, ingredients }): [string, Portions] => [
      id,
      {
        servings,
        ingredients: ingredients.map((item) => ({
          ...item,
          quantity: item.quantity?.toNumber() ?? null,
        })),
      },
    ]),
    ...CATALOG.map(({ slug, servings, ingredients }): [string, Portions] => [
      `${CATALOG_PREFIX}${slug}`,
      {
        servings,
        ingredients: ingredients.map(([name, text]) => {
          const ingredient = book.find(name)
          const quantity = parseQuantity(text, ingredient?.defaultUnit)

          return {
            name,
            ingredientKey: ingredient?.key ?? null,
            quantity: quantity?.value ?? null,
            unit: quantity?.unit ?? null,
          }
        }),
      },
    ]),
  ])

  return { book, portions, candidates: [...own, ...catalog.map(toCandidate)] }
}
