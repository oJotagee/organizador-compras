import { z } from 'zod'
import { ALLERGEN_VALUES } from './allergens'
import { MARKET_VALUES } from './markets/market'
import { MEAL_VALUES } from './meals'
import { parseMoney } from './money'

export const CUISINES = [
  { value: 'BRASILEIRA', label: 'Brasileira caseira' },
  { value: 'ITALIANA', label: 'Italiana' },
  { value: 'ARABE', label: 'Árabe' },
  { value: 'ASIATICA', label: 'Asiática' },
  { value: 'MEXICANA', label: 'Mexicana' },
  { value: 'LEVE', label: 'Leve e saudável' },
] as const

export type Cuisine = (typeof CUISINES)[number]['value']

export const MEATS = [
  { value: 'BOI', label: 'Boi' },
  { value: 'FRANGO', label: 'Frango' },
  { value: 'PORCO', label: 'Porco' },
  { value: 'PEIXE', label: 'Peixe e frutos do mar' },
] as const

export type Meat = (typeof MEATS)[number]['value']

export const APPLIANCES = [
  { value: 'FORNO', label: 'Forno' },
  { value: 'AIR_FRYER', label: 'Air fryer' },
  { value: 'PRESSAO', label: 'Panela de pressão' },
  { value: 'LIQUIDIFICADOR', label: 'Liquidificador' },
  { value: 'MICRO_ONDAS', label: 'Micro-ondas' },
  { value: 'BATEDEIRA', label: 'Batedeira' },
] as const

export type Appliance = (typeof APPLIANCES)[number]['value']

export const WEEKDAYS = [
  { value: 1, label: 'Segunda' },
  { value: 2, label: 'Terça' },
  { value: 3, label: 'Quarta' },
  { value: 4, label: 'Quinta' },
  { value: 5, label: 'Sexta' },
  { value: 6, label: 'Sábado' },
  { value: 0, label: 'Domingo' },
] as const

const values = <T extends string>(options: readonly { value: T }[]) =>
  options.map(({ value }) => value) as [T, ...T[]]

const times = z.number().int().min(0).max(14)

export const meatsSchema = z.object({ BOI: times, FRANGO: times, PORCO: times, PEIXE: times })

export const drinksSchema = z
  .array(
    z.object({
      name: z.string().trim().min(1, 'Informe a bebida').max(80, 'Use no máximo 80 caracteres'),
      quantity: z.number().int().min(1).max(50),
    }),
  )
  .max(20, 'Use no máximo 20 bebidas')

export const preferencesSchema = z.object({
  cuisines: z.array(z.enum(values(CUISINES))).max(CUISINES.length),
  allergies: z.array(z.enum(ALLERGEN_VALUES)).max(ALLERGEN_VALUES.length),
  lactoseFree: z.boolean(),
  avoidText: z.string().max(500, 'Texto longo demais'),
  people: z.number().int().min(1).max(20),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1, 'Escolha pelo menos um dia').max(7),
  meals: z
    .array(z.enum(MEAL_VALUES))
    .min(1, 'Escolha pelo menos uma refeição')
    .max(MEAL_VALUES.length),
  meats: meatsSchema,
  appliances: z.array(z.enum(values(APPLIANCES))).max(APPLIANCES.length),
  cep: z
    .string()
    .trim()
    .regex(/^(\d{5}-?\d{3})?$/, 'Informe os 8 números do CEP'),
  markets: z.array(z.enum(MARKET_VALUES)).max(MARKET_VALUES.length),
  budgetText: z
    .string()
    .trim()
    .max(20)
    .refine((text) => !text || parseMoney(text) !== null, 'Informe um valor, como 300'),
  drinks: drinksSchema,
})

export type PreferencesInput = z.infer<typeof preferencesSchema>

export type Preferences = Omit<PreferencesInput, 'avoidText' | 'budgetText' | 'cep'> & {
  avoid: string[]
  cep: string | null
  weeklyBudget: number | null
}

export const DEFAULT_PREFERENCES: PreferencesInput = {
  cuisines: [],
  allergies: [],
  lactoseFree: false,
  avoidText: '',
  people: 2,
  weekdays: [0, 1, 2, 3, 4, 5, 6],
  meals: ['LUNCH', 'DINNER'],
  meats: { BOI: 4, FRANGO: 5, PORCO: 2, PEIXE: 2 },
  appliances: ['FORNO', 'PRESSAO', 'LIQUIDIFICADOR', 'MICRO_ONDAS'],
  cep: '',
  markets: [...MARKET_VALUES],
  budgetText: '',
  drinks: [],
}

export function toPreferences(values: PreferencesInput): Preferences {
  const { avoidText, budgetText, cep, ...input } = values

  const avoid = avoidText
    .split(/[,;\n]+/)
    .map((term) => term.trim())
    .filter(Boolean)

  return {
    ...input,
    cuisines: [...new Set(input.cuisines)],
    allergies: [...new Set(input.allergies)],
    weekdays: [...new Set(input.weekdays)],
    meals: [...new Set(input.meals)],
    appliances: [...new Set(input.appliances)],
    markets: [...new Set(input.markets)],
    avoid: [...new Set(avoid)],
    cep: cep.replace('-', '') || null,
    weeklyBudget: parseMoney(budgetText),
  }
}
