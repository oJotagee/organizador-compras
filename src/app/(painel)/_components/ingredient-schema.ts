import { z } from 'zod'
import { ALLERGEN_VALUES } from '@/lib/allergens'
import { ingredientNameKey } from '@/lib/ingredients'
import { uploadedPhoto } from '@/lib/photo-url'

export const ingredientSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Informe o nome')
      .max(80, 'Nome longo demais')
      .refine((name) => ingredientNameKey(name) !== '', 'Use letras no nome'),
    photoUrl: uploadedPhoto.nullable(),
    defaultUnit: z.enum(['G', 'ML', 'UN']).nullable(),
    contains: z.array(z.enum(ALLERGEN_VALUES)).max(ALLERGEN_VALUES.length),
    containsNone: z.boolean(),
  })
  .refine(({ contains, containsNone }) => !(containsNone && contains.length), {
    path: ['contains'],
    error: 'Marque o que contém ou "Nenhum destes"',
  })

export type IngredientInput = z.infer<typeof ingredientSchema>
