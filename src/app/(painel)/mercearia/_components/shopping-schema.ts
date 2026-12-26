import { z } from 'zod'
import { MARKET_VALUES } from '@/lib/markets/market'
import { parseMoney } from '@/lib/money'
import { parseQuantity } from '@/lib/quantity'

const lineKey = z.string().min(1).max(200)

export const extraSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome').max(80, 'Use no máximo 80 caracteres'),
  quantity: z.string().trim().max(60, 'Use no máximo 60 caracteres'),
})

export type ExtraInput = z.infer<typeof extraSchema>

export const buySchema = z.object({
  lineKey,
  submissionId: z.uuid(),
  kind: z.enum(['BOUGHT', 'HAVE']),
})

export type BuyInput = z.infer<typeof buySchema>

export const productsSchema = z.object({ lineKey, search: z.string().trim().max(80) })

export type ProductsInput = z.infer<typeof productsSchema>

export const choiceSchema = z.object({ lineKey, productId: z.string().min(1).max(40).nullable() })

export type ChoiceInput = z.infer<typeof choiceSchema>

export const manualPriceSchema = z.object({
  market: z.enum(MARKET_VALUES),
  size: z
    .string()
    .trim()
    .max(40)
    .refine((text) => !text || parseQuantity(text) !== null, 'Escreva como 500 g, 1 L ou 12 un'),
  price: z
    .string()
    .trim()
    .max(20)
    .refine((text) => parseMoney(text) !== null, 'Informe um valor, como 4,99'),
})

export type ManualPriceInput = z.infer<typeof manualPriceSchema>

export const PASTE_LIMIT = 200_000

export const pasteSchema = z.string().max(PASTE_LIMIT)
