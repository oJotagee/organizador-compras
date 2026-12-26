import { convert } from './convert'
import { type IngredientBook, ingredientNameKey, splitNames } from './ingredients'
import type { Quantity, QuantityUnit } from './quantity'

type Measured = { quantity: number | null; unit: QuantityUnit | null }

export type NeedIngredient = Measured & { name: string; ingredientKey: string | null }

export type PlannedIngredients = {
  title: string
  factor: number
  ingredients: NeedIngredient[]
}

export type StockItem = Measured & { name: string; ingredientKey: string | null }

export type Need = {
  itemKey: string
  name: string
  ingredientKey: string | null
  quantity: Quantity | null
  isPartial: boolean
  countsPacks: boolean
  recipes: string[]
  meals: number[]
}

type NeedInput = {
  meals: PlannedIngredients[]
  drinks: { name: string; quantity: number }[]
  pantry: StockItem[]
  book: IngredientBook
}

type Group = Omit<Need, 'quantity' | 'isPartial'> & { parts: Quantity[]; isVague: boolean }

const FREE = new Set(['agua'])

const UNITS: QuantityUnit[] = ['G', 'ML', 'UN']

const round = (value: number) => Math.round(value * 1000) / 1000

export const itemKeyOf = (name: string, ingredientKey: string | null) =>
  ingredientKey ?? `nome:${ingredientNameKey(name)}`

const toQuantity = ({ quantity, unit }: Measured, factor = 1): Quantity | null =>
  quantity && unit ? { value: quantity * factor, unit } : null

function sumParts(parts: Quantity[], key: string | null) {
  const totals = UNITS.filter((unit) => parts.some((part) => part.unit === unit)).map((unit) => {
    const converted = parts.flatMap((part) => convert(part, unit, key) ?? [])

    return {
      unit,
      value: converted.reduce((sum, { value }) => sum + value, 0),
      missed: parts.length - converted.length,
    }
  })

  return totals.toSorted((a, b) => a.missed - b.missed)[0] ?? null
}

export function shoppingNeed({ meals, drinks, pantry, book }: NeedInput): Need[] {
  const groups = new Map<string, Group>()

  const groupOf = (name: string, savedKey: string | null, countsPacks: boolean) => {
    const ingredient = book.get(savedKey) ?? book.find(name)
    const ingredientKey = ingredient?.key ?? null
    const itemKey = itemKeyOf(name, ingredientKey)

    const group = groups.get(itemKey) ?? {
      itemKey,
      name: ingredient?.name ?? name,
      ingredientKey,
      countsPacks,
      recipes: [],
      meals: [],
      parts: [],
      isVague: false,
    }

    groups.set(itemKey, group)

    return group
  }

  for (const [index, { title, factor, ingredients }] of meals.entries()) {
    const items = ingredients.flatMap((item): NeedIngredient[] => {
      const names = splitNames(item.name, book)

      return names.length === 1
        ? [item]
        : names.map((name) => ({ name, ingredientKey: null, quantity: null, unit: null }))
    })

    for (const item of items) {
      const group = groupOf(item.name, item.ingredientKey, false)
      const quantity = toQuantity(item, factor)

      if (quantity) group.parts.push(quantity)
      else group.isVague = true

      if (!group.recipes.includes(title)) group.recipes.push(title)

      if (!group.meals.includes(index)) group.meals.push(index)
    }
  }

  for (const [key, group] of groups) if (FREE.has(group.ingredientKey ?? '')) groups.delete(key)

  for (const { name, quantity } of drinks) {
    groupOf(name, null, true).parts.push({ value: quantity, unit: 'UN' })
  }

  const stockOf = (itemKey: string) =>
    pantry.filter((item) => {
      const key = book.get(item.ingredientKey)?.key ?? book.find(item.name)?.key ?? null

      return itemKeyOf(item.name, key) === itemKey
    })

  return [...groups.values()].flatMap(({ parts, isVague, ...group }): Need[] => {
    const stock = stockOf(group.itemKey)
    const total = sumParts(parts, group.ingredientKey)

    if (!total) {
      return isVague && !stock.length ? [{ ...group, quantity: null, isPartial: false }] : []
    }

    const owned = stock.reduce((sum, item) => {
      const quantity = toQuantity(item)

      return sum + ((quantity && convert(quantity, total.unit, group.ingredientKey)?.value) || 0)
    }, 0)

    const value = round(total.value - owned)

    if (value <= 0) return []

    return [{ ...group, quantity: { value, unit: total.unit }, isPartial: total.missed > 0 }]
  })
}

export function ownedNeeds(input: NeedInput): Need[] {
  const missing = new Set(shoppingNeed(input).map(({ itemKey }) => itemKey))

  return shoppingNeed({ ...input, pantry: [] }).filter(({ itemKey }) => !missing.has(itemKey))
}
