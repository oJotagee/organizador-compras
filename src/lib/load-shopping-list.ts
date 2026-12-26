import 'server-only'
import { cache } from 'react'
import { SECTIONS } from '@/data/ingredient-sections'
import { todayInSaoPaulo } from './expiry'
import { loadShelf } from './load-shelf'
import type { Offer } from './pick-offer'
import { NOT_PREPARED, toDate } from './planned-meal'
import { prisma } from './prisma'
import { roundUp } from './quantity'
import { sectionOf } from './section'
import { itemKeyOf, type Need, ownedNeeds, shoppingNeed } from './shopping-need'
import { weekFrom } from './week'

export const BOUGHT_DAYS = 7

const DAY_MS = 86_400_000

type LineNeed = Need & { extraId: string | null; quantityText: string | null }

export type ShoppingLine = LineNeed & {
  key: string
  section: (typeof SECTIONS)[number]['value']
  photo: string | null
  offer: Offer | null
}

const order = SECTIONS.map(({ value }) => value)

export const loadShoppingList = cache(async (userId: string) => {
  const now = new Date()
  const today = todayInSaoPaulo(now)
  const days = weekFrom(today)

  const [{ preferences, book, shelf }, planned, pantry, items] = await Promise.all([
    loadShelf(userId),
    prisma.plannedMeal.findMany({
      where: { userId, date: { gte: toDate(days[0]), lte: toDate(days[6]) }, ...NOT_PREPARED },
      orderBy: [{ date: 'asc' }, { meal: 'asc' }],
      select: {
        id: true,
        servings: true,
        recipe: {
          select: {
            title: true,
            servings: true,
            ingredients: {
              orderBy: { position: 'asc' },
              select: { name: true, ingredientKey: true, quantity: true, unit: true },
            },
          },
        },
      },
    }),
    prisma.pantryItem.findMany({
      where: { userId, OR: [{ expiresAt: null }, { expiresAt: { gte: toDate(today) } }] },
      select: { name: true, ingredientKey: true, quantity: true, unit: true },
    }),
    prisma.shoppingItem.findMany({
      where: {
        userId,
        OR: [
          { boughtAt: null },
          { boughtAt: { gte: new Date(now.getTime() - BOUGHT_DAYS * DAY_MS) } },
        ],
      },
      orderBy: { createdAt: 'asc' },
    }),
  ])

  const measured = <T extends { quantity: { toNumber: () => number } | null }>(row: T) => ({
    ...row,
    quantity: row.quantity?.toNumber() ?? null,
  })

  const source = {
    meals: planned.map(({ id, servings, recipe }) => ({
      id,
      title: recipe.title,
      factor: servings / recipe.servings,
      ingredients: recipe.ingredients.map(measured),
    })),
    drinks: preferences?.drinks ?? [],
    pantry: pantry.map(measured),
    book,
  }

  const needs = shoppingNeed(source).map(
    (need): LineNeed => ({
      ...need,
      quantity: need.quantity && roundUp(need.quantity),
      extraId: null,
      quantityText: null,
    }),
  )

  const extras = items
    .filter(({ boughtAt }) => !boughtAt)
    .map(
      ({ id, name, ingredientKey, quantity, unit, quantityText, countsPacks }): LineNeed => ({
        extraId: id,
        itemKey: itemKeyOf(name, ingredientKey),
        name,
        ingredientKey,
        quantity: quantity && unit ? { value: quantity.toNumber(), unit } : null,
        quantityText,
        isPartial: quantityText !== null && !quantity,
        countsPacks,
        recipes: [],
        meals: [],
      }),
    )

  const lines = [...needs, ...extras]
    .map((need): ShoppingLine => {
      const ingredient = book.get(need.ingredientKey)
      const offer = shelf.pick(need)

      return {
        ...need,
        key: need.extraId ? `extra:${need.extraId}` : need.itemKey,
        section: sectionOf(need.name, ingredient),
        photo: ingredient?.photo ?? offer?.product.photoUrl ?? null,
        offer,
      }
    })
    .toSorted(
      (a, b) =>
        order.indexOf(a.section) - order.indexOf(b.section) ||
        a.name.localeCompare(b.name, 'pt-BR'),
    )

  const owned = ownedNeeds(source)
    .filter(({ itemKey }) => !lines.some((line) => line.itemKey === itemKey))
    .map(({ itemKey, name, ingredientKey, quantity }) => ({
      key: itemKey,
      name,
      photo: book.get(ingredientKey)?.photo ?? null,
      quantity: quantity && roundUp(quantity),
    }))
    .toSorted((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

  const bought = items
    .filter(({ boughtAt }) => boughtAt)
    .map(({ id, name, ingredientKey, boughtQuantity, boughtUnit, cents }) => ({
      id,
      name,
      photo: book.get(ingredientKey)?.photo ?? null,
      quantity:
        boughtQuantity && boughtUnit
          ? { value: boughtQuantity.toNumber(), unit: boughtUnit }
          : null,
      cents,
    }))

  const missing = lines.filter(({ offer }) => !offer).length
  const toBuy = lines.reduce((sum, { offer }) => sum + (offer?.cents ?? 0), 0)
  const spent = bought.reduce((sum, { cents }) => sum + (cents ?? 0), 0)

  const spentToday = items.reduce(
    (sum, { boughtAt, cents }) =>
      sum + (boughtAt && todayInSaoPaulo(boughtAt) === today ? (cents ?? 0) : 0),
    0,
  )

  return { today, preferences, source, lines, owned, bought, missing, toBuy, spent, spentToday }
})
