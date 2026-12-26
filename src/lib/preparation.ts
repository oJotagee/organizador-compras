import { z } from 'zod'

export const savedDiscountsSchema = z.array(
  z.object({
    itemId: z.string(),
    before: z.number(),
    after: z.number(),
    name: z.string(),
    ingredientKey: z.string().nullable(),
    unit: z.enum(['G', 'ML', 'UN']),
    quantityText: z.string().nullable(),
    expiresAt: z.iso.date().nullable(),
  }),
)

export type SavedDiscount = z.infer<typeof savedDiscountsSchema>[number]

export const prepareSchema = z.object({
  recipeId: z.string().min(1).max(40),
  servings: z.number().int().min(1).max(50),
  submissionId: z.uuid(),
  plannedMealId: z.string().min(1).max(40).optional(),
})

export type PrepareInput = z.infer<typeof prepareSchema>

export type Preparation = { id: string; names: string[] }
