import { findBlocks } from './allergens'
import type { IngredientBook } from './ingredients'
import type { Meal } from './meals'
import {
  APPLIANCES,
  type Appliance,
  type Cuisine,
  MEATS,
  type Meat,
  type Preferences,
} from './preferences'
import { normalizeText } from './text'

export type Candidate = {
  ref: string
  title: string
  source: 'LIBRARY' | 'CATALOG' | 'AI'
  meals: Meal[]
  lunchbox: boolean
  minutes: number | null
  protein: number | null
  cuisine: Cuisine | null
  ingredients: string[]
  steps: string[]
}

export type EmptySlot = { date: string; meal: Meal }

export type Slot = EmptySlot & { ref: string }

type PlanInput = {
  days: string[]
  kept: Slot[]
  previous: string[]
  expiringKeys: string[]
  seed: string
  candidates: Candidate[]
  preferences: Preferences
  book: IngredientBook
  open?: EmptySlot[]
  budget?: { limit: number; costOf: (refs: string[]) => number }
}

export const MAX_MINUTES = 45

const QUICK_MINUTES = 30

const QUICK_PROTEIN = 20

const MAX_WITHOUT_RICE = 2

const DAY_MS = 86_400_000
const MAX_REPEATS = 2
const MAX_STARTS = 12
const EXTRA_STEP = 500
const TIERS = { LIBRARY: 0, CATALOG: 1, AI: 2 }

const addDays = (date: string, days: number) =>
  new Date(Date.parse(date) + days * DAY_MS).toISOString().slice(0, 10)

export const weekFrom = (today: string) =>
  Array.from({ length: 7 }, (_, index) => addDays(today, index))

export const weekdayOf = (date: string) => new Date(date).getUTCDay()

const isWorkday = ({ date }: EmptySlot) => weekdayOf(date) >= 1 && weekdayOf(date) <= 5

export const needsLunchbox = (slot: EmptySlot) => slot.meal === 'LUNCH' && isWorkday(slot)

export const isSameSlot = (a: EmptySlot, b: EmptySlot) => a.date === b.date && a.meal === b.meal

export const isLeftover = (lunch: EmptySlot, dinner: EmptySlot) =>
  needsLunchbox(lunch) && dinner.meal === 'DINNER' && addDays(dinner.date, 1) === lunch.date

const SOUP = /^(sopas?|cremes?|canjas?|caldos?|caldinhos?)\b/

const MAIN_MEATS: Meat[] = ['FRANGO', 'PEIXE']

const MEAT_WORDS: Record<Meat, RegExp> = {
  BOI: /\b(carnes?|bifes?|costelas?|patinho|acem|alcatra|picanha|maminha|fraldinha|cupim|rabada|mocoto|bucho|chuleta|fiambre|musculo|contrafile|file mignon|charque|hamburguer|almondegas?|cordeiro|coxao|lagarto|paleta)\b/,
  FRANGO: /\b(frango|galinha|sobrecoxas?|coxas?|peru|chester)\b/,
  PORCO:
    /\b(porco|suin[oa]s?|bacon|linguicas?|calabresa|presunto|apresuntado|lombo|pernil|bistecas?|salsichas?|salame|paio|torresmo|mortadela)\b/,
  PEIXE:
    /\b(peixes?|salmao|atum|tilapia|bacalhau|sardinhas?|merluza|pescada|panga|linguado|truta|cacao|camarao|camaroes|lulas?|polvos?|mariscos?|frutos do mar|kani)\b/,
}

export function meatsOf(ingredients: string[]): Meat[] {
  const names = ingredients.map((name) =>
    normalizeText(name)
      .replace(/-/g, ' ')
      .replace(/\bpao (de |para )?hamburguer\b/g, '')
      .replace(/\b(carne|bife|paleta|costel(et)?a) (de )?(porco|suin[oa])\b/g, 'porco')
      .replace(/\b(carne|bife|hamburguer|almondegas?) (de )?(frango|peixe)\b/g, '$3')
      .replace(/\bcarne (de )?(soja|jaca|vegetal)\b/g, ''),
  )

  return MEATS.filter(({ value }) => names.some((name) => MEAT_WORDS[value].test(name))).map(
    ({ value }) => value,
  )
}

const APPLIANCE_WORDS: Record<Appliance, RegExp> = {
  FORNO: /\b(forno|assadeira)\b/,
  AIR_FRYER: /\b(air ?fryer|fritadeira eletrica|airfryer)\b/,
  PRESSAO: /(?<!sem )\b(pressao)\b/,
  LIQUIDIFICADOR: /\bliquidificador\b/,
  MICRO_ONDAS: /\bmicro ?ondas\b/,
  BATEDEIRA: /\bbatedeira\b/,
}

const NO_APPLIANCE = /\b(panela comum|frigideira|fogao)\b/

export function missingAppliances(steps: string[], owned: Appliance[]): Appliance[] {
  const text = normalizeText(steps.join('\n')).replace(/-/g, ' ')
  const missing = new Set<Appliance>()

  for (const sentence of text.split(/[.;\n]/)) {
    const needed = APPLIANCES.map(({ value }) => value).filter((value) =>
      APPLIANCE_WORDS[value].test(sentence),
    )

    const hasChoice = /\bou\b/.test(sentence)
    const isCovered =
      hasChoice && (NO_APPLIANCE.test(sentence) || needed.some((value) => owned.includes(value)))

    if (isCovered) continue

    for (const value of needed) if (!owned.includes(value)) missing.add(value)
  }

  if (/\bpanela comum\b/.test(text)) missing.delete('PRESSAO')

  return [...missing]
}

export function rejectionsOf(
  { title, ingredients, steps }: Pick<Candidate, 'title' | 'ingredients' | 'steps'>,
  preferences: Preferences,
  book: IngredientBook,
) {
  const missing = missingAppliances(steps, preferences.appliances)
  const labels = APPLIANCES.filter(({ value }) => missing.includes(value))
  const unwanted = meatsOf(ingredients).filter((meat) => preferences.meats[meat] === 0)

  return [
    ...findBlocks({ names: ingredients, texts: [title, ...steps] }, preferences, book),
    ...labels.map(({ label }) => `Precisa de ${label.toLowerCase()}`),
    ...MEATS.filter(({ value }) => unwanted.includes(value)).map(
      ({ label }) => `Leva ${label.toLowerCase()}, que você marcou para não comer`,
    ),
  ]
}

function hash(text: string) {
  let value = 2_166_136_261

  for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16_777_619)

  return value >>> 0
}

type Plan = { slots: Slot[]; missing: EmptySlot[] }

function planOnce(input: PlanInput): Plan & { total: number } {
  const { days, kept, previous, expiringKeys, seed, candidates, preferences, book, budget } = input

  const pool = candidates.map((candidate) => {
    const found = candidate.ingredients.map((name) => book.find(name))

    return {
      ...candidate,
      meats: meatsOf(candidate.ingredients),
      hasRice: candidate.ingredients.some((name) => /^arroz\b/.test(normalizeText(name))),
      isAllowed:
        rejectionsOf(candidate, preferences, book).length === 0 &&
        !SOUP.test(normalizeText(candidate.title)) &&
        (candidate.source === 'LIBRARY' || !found.some((item) => item?.isTreat)),
      rescues: found.filter((item) => item && expiringKeys.includes(item.key)).length,
      order: hash(`${seed}${candidate.ref}`),
    }
  })

  type Option = (typeof pool)[number]

  const byRef = new Map(pool.map((candidate) => [candidate.ref, candidate]))

  const open =
    input.open ??
    days
      .filter((date) => preferences.weekdays.includes(weekdayOf(date)))
      .flatMap((date) => preferences.meals.map((meal) => ({ date, meal })))
      .filter((slot) => !kept.some((other) => isSameSlot(other, slot)))

  const isNear = (a: EmptySlot, b: EmptySlot) =>
    Math.abs(Date.parse(a.date) - Date.parse(b.date)) <= DAY_MS

  const place = (unit: EmptySlot[], ref: string) => unit.map((slot) => ({ ...slot, ref }))

  const cookedIn = (filled: Slot[]) =>
    filled
      .filter((slot) => !filled.some((other) => other.ref === slot.ref && isLeftover(slot, other)))
      .flatMap(({ ref }) => byRef.get(ref) ?? [])

  const timesOf = (meat: Meat, filled: Slot[]) =>
    cookedIn(filled).filter(({ meats }) => meats.includes(meat)).length

  const fitsWeek = ({ ref, isAllowed, meats }: Option, unit: EmptySlot[], filled: Slot[]) =>
    isAllowed &&
    filled.filter((other) => other.ref === ref).length + unit.length <= MAX_REPEATS &&
    meats.every(
      (meat) => timesOf(meat, [...filled, ...place(unit, ref)]) <= preferences.meats[meat],
    )

  const isEasy = ({ minutes, protein, meats, hasRice }: Option, filled: Slot[]) =>
    minutes !== null &&
    minutes <= QUICK_MINUTES &&
    (protein ?? 0) >= QUICK_PROTEIN &&
    meats.length > 0 &&
    (hasRice || cookedIn(filled).filter((dish) => !dish.hasRice).length < MAX_WITHOUT_RICE) &&
    meats.every((meat) => MAIN_MEATS.includes(meat) || timesOf(meat, filled) === 0)

  const fits = (candidate: Option, unit: EmptySlot[], filled: Slot[]) =>
    fitsWeek(candidate, unit, filled) &&
    (candidate.minutes ?? 0) <= MAX_MINUTES &&
    candidate.meals.includes(unit[0].meal) &&
    (candidate.lunchbox || !unit.some(needsLunchbox)) &&
    !filled.some((other) => other.ref === candidate.ref && unit.some((slot) => isNear(other, slot)))

  const slots: Slot[] = []
  const pairs: EmptySlot[][] = []
  const singles: EmptySlot[] = []

  for (const slot of open) {
    const isDinnerBefore = (other: EmptySlot) => isLeftover(slot, other)

    if (open.some(isDinnerBefore)) continue

    const dinner = byRef.get(kept.find(isDinnerBefore)?.ref ?? '')

    if (
      dinner?.lunchbox &&
      dinner.meals.includes('DINNER') &&
      fitsWeek(dinner, [slot], [...kept, ...slots])
    ) {
      slots.push({ ...slot, ref: dinner.ref })
      continue
    }

    const lunch = open.find((other) => isLeftover(other, slot))

    if (lunch) pairs.push([slot, lunch])
    else singles.push(slot)
  }

  const units: { unit: EmptySlot[]; ref: string }[] = []
  const missing: EmptySlot[] = []

  const filledWithout = (skipped?: EmptySlot[]) => [
    ...kept,
    ...slots,
    ...units.filter(({ unit }) => unit !== skipped).flatMap(({ unit, ref }) => place(unit, ref)),
  ]

  function fill(unit: EmptySlot[]) {
    const filled = filledWithout()

    const meatsNearby = filled
      .filter((other) => unit.some((slot) => isNear(other, slot)))
      .flatMap(({ ref }) => byRef.get(ref)?.meats ?? [])

    const fresh = filled.slice(kept.length).map(({ ref }) => ref)
    const spent = budget?.costOf(fresh) ?? 0

    const extraCost = ({ ref }: Option) =>
      budget
        ? Math.floor((budget.costOf([...fresh, ...unit.map(() => ref)]) - spent) / EXTRA_STEP)
        : 0

    const rank = (candidate: Option) => [
      Number(unit.some(isWorkday) !== isEasy(candidate, filled)),
      filled.filter(({ ref }) => ref === candidate.ref).length,
      -candidate.rescues,
      extraCost(candidate),
      TIERS[candidate.source],
      Number(previous.includes(candidate.ref)),
      candidate.meats.filter((meat) => meatsNearby.includes(meat)).length,
      Number(!candidate.cuisine || !preferences.cuisines.includes(candidate.cuisine)),
      candidate.order,
    ]

    const [best] = pool
      .filter((candidate) => fits(candidate, unit, filled))
      .map((candidate) => ({ ref: candidate.ref, rank: rank(candidate) }))
      .toSorted((a, b) => {
        const index = a.rank.findIndex((value, position) => value !== b.rank[position])

        return index < 0 ? 0 : a.rank[index] - b.rank[index]
      })

    if (best) units.push({ unit, ref: best.ref })

    return best !== undefined
  }

  const split = pairs.filter((pair) => !fill(pair)).flat()

  const rest = [...singles, ...split].toSorted(
    (a, b) =>
      Number(needsLunchbox(b)) - Number(needsLunchbox(a)) ||
      Number(isWorkday(b)) - Number(isWorkday(a)),
  )

  for (const slot of rest) if (!fill([slot])) missing.push(slot)

  const refsOf = (list: Slot[]) => list.map(({ ref }) => ref)

  let total = budget?.costOf(
    refsOf([...slots, ...units.flatMap(({ unit, ref }) => place(unit, ref))]),
  )

  while (budget && total !== undefined && total > budget.limit) {
    let best: { index: number; ref: string; cost: number } | null = null

    for (const [index, { unit, ref }] of units.entries()) {
      const others = filledWithout(unit)
      const fresh = refsOf(others.slice(kept.length))

      const current = byRef.get(ref)

      const staysEasy = unit.some(isWorkday) && current !== undefined && isEasy(current, others)

      for (const candidate of pool) {
        if (candidate.ref === ref || !fits(candidate, unit, others)) continue

        if (staysEasy && !isEasy(candidate, others)) continue

        const cost = budget.costOf([...fresh, ...unit.map(() => candidate.ref)])

        if (cost < (best?.cost ?? total)) best = { index, ref: candidate.ref, cost }
      }
    }

    if (!best) break

    units[best.index].ref = best.ref
    total = best.cost
  }

  slots.push(...units.flatMap(({ unit, ref }) => place(unit, ref)))

  const byDate = (a: EmptySlot, b: EmptySlot) => a.date.localeCompare(b.date)

  return {
    slots: slots.toSorted(byDate),
    missing: missing.toSorted(byDate),
    total: total ?? 0,
  }
}

export function planWeek(input: PlanInput): Plan {
  let best = planOnce(input)

  for (let start = 1; input.budget && start < MAX_STARTS; start += 1) {
    if (best.total <= input.budget.limit) break

    const other = planOnce({ ...input, seed: `${input.seed}${start}` })

    if (other.missing.length <= best.missing.length && other.total < best.total) best = other
  }

  return { slots: best.slots, missing: best.missing }
}
