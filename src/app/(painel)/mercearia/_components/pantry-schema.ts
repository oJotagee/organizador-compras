import { z } from 'zod'

export const pantrySchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome').max(80, 'Use no máximo 80 caracteres'),
  quantity: z.string().trim().max(60, 'Use no máximo 60 caracteres'),
  expiresAt: z.union([z.literal(''), z.iso.date('Informe uma data válida')]),
})

export type PantryInput = z.infer<typeof pantrySchema>

export type PantryItemView = {
  id: string
  name: string
  photo: string | null
  quantityText: string
  expiresAt: string | null
}
