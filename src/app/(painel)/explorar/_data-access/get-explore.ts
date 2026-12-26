import 'server-only'
import type { CatalogRecipe } from '@/data/catalog-recipe'
import { CATALOG, catalogPhoto, toCandidate } from '@/lib/catalog'
import { requireUserId } from '@/lib/current-user'
import { loadIngredientBook } from '@/lib/custom-ingredients'
import { loadPreferences } from '@/lib/load-preferences'
import { prisma } from '@/lib/prisma'
import { matchesSearch } from '@/lib/recipe-list'
import { loadPhotoGaps } from '@/lib/recipe-photos'
import { rejectionsOf } from '@/lib/week'

export type ExploreCard = {
  href: string
  title: string
  photo: string | null
  minutes: number | null
  warning: string | null
}

const LIGHT = 'Leves e sem lactose'
const MAX_PICKS = 12

const fitsFirst = (cards: ExploreCard[]) =>
  cards.toSorted((a, b) => Number(a.warning !== null) - Number(b.warning !== null))

export async function getExplore(search: string) {
  const userId = await requireUserId()

  const [preferences, book, gaps, suggested] = await Promise.all([
    loadPreferences(userId),
    loadIngredientBook(userId),
    loadPhotoGaps(userId),
    prisma.recipe.findMany({
      where: { userId, sourceType: 'AI', inLibrary: false },
      orderBy: { createdAt: 'desc' },
      take: 24,
      select: {
        id: true,
        title: true,
        photoUrl: true,
        minutes: true,
        ingredients: { select: { name: true } },
        steps: { select: { text: true } },
      },
    }),
  ])

  const warningOf = (recipe: { title: string; ingredients: string[]; steps: string[] }) =>
    preferences ? (rejectionsOf(recipe, preferences, book)[0] ?? null) : null

  const groups = new Map<string, ExploreCard[]>()

  const add = (group: string, card: ExploreCard) => {
    if (matchesSearch(card.title, search)) groups.set(group, [...(groups.get(group) ?? []), card])
  }

  const toCard = (recipe: CatalogRecipe): ExploreCard => ({
    href: `/explorar/${recipe.slug}`,
    title: recipe.title,
    photo: catalogPhoto(recipe.slug),
    minutes: recipe.minutes,
    warning: warningOf(toCandidate(recipe)),
  })

  const rankOf = ({ group, cuisine }: CatalogRecipe) =>
    (preferences?.lactoseFree && group !== LIGHT ? 2 : 0) +
    (preferences?.cuisines.includes(cuisine) ? 0 : 1)

  for (const recipe of CATALOG) add(recipe.group, toCard(recipe))

  const suggestions = suggested
    .map(
      (recipe): ExploreCard => ({
        href: `/receitas/${recipe.id}`,
        title: recipe.title,
        photo: recipe.photoUrl,
        minutes: recipe.minutes,
        warning: warningOf({
          title: recipe.title,
          ingredients: recipe.ingredients.map(({ name }) => name),
          steps: recipe.steps.map(({ text }) => text),
        }),
      }),
    )
    .filter(({ title, warning }) => !warning && matchesSearch(title, search))

  const hasDiet =
    preferences !== null &&
    (preferences.lactoseFree || preferences.allergies.length > 0 || preferences.avoid.length > 0)

  const picks =
    preferences && !search
      ? CATALOG.filter((recipe) => recipe.meals.length && !warningOf(toCandidate(recipe)))
          .toSorted((a, b) => rankOf(a) - rankOf(b))
          .slice(0, MAX_PICKS)
          .map(toCard)
      : []

  return {
    groups: [...groups].map(([group, cards]): [string, ExploreCard[]] => [group, fitsFirst(cards)]),
    picks,
    hasDiet,
    suggestions,
    missingPhotos: gaps.length,
    hasPreferences: preferences !== null,
  }
}
