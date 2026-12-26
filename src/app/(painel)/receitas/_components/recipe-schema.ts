import { z } from 'zod'
import { MEAL_VALUES } from '@/lib/meals'
import { recipePhoto } from '@/lib/photo-url'

const nutrition = z.number('Use um número').int('Use um número inteiro').min(0).max(9999).nullable()

export const recipeSchema = z.object({
  submissionId: z.union([z.uuid(), z.string().regex(/^catalogo:[a-z0-9-]{1,60}$/)]),
  title: z.string().trim().min(1, 'Informe o nome da receita').max(120, 'Nome longo demais'),
  photoUrl: recipePhoto.nullable(),
  sourceType: z.enum(['SOCIAL', 'SITE', 'TEXT', 'PHOTO', 'MANUAL', 'CATALOG', 'AI']),
  sourceUrl: z
    .url({ protocol: /^https?$/, error: 'Link inválido' })
    .max(2000)
    .nullable(),
  author: z.string().trim().max(120).nullable(),
  minutes: z
    .number('Use um número')
    .int('Use minutos inteiros')
    .min(1, 'Use pelo menos 1 minuto')
    .max(1440, 'Use no máximo 1440 minutos')
    .nullable(),
  servings: z
    .number('Informe de 1 a 50 porções')
    .int('Informe de 1 a 50 porções')
    .min(1, 'Informe de 1 a 50 porções')
    .max(50, 'Informe de 1 a 50 porções'),
  calories: nutrition,
  protein: nutrition,
  carbs: nutrition,
  fat: nutrition,
  lunchbox: z.boolean(),
  meals: z.array(z.enum(MEAL_VALUES)).max(MEAL_VALUES.length),
  notes: z.string().trim().max(2000, 'Texto longo demais').nullable(),
  folderId: z.string().max(40).nullable(),
  ingredients: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Informe o ingrediente').max(120, 'Nome longo demais'),
        quantity: z.string().trim().max(60, 'Quantidade longa demais'),
      }),
    )
    .min(1, 'Adicione pelo menos um ingrediente')
    .max(80, 'Use no máximo 80 ingredientes'),
  steps: z
    .array(
      z.object({
        text: z.string().trim().min(1, 'Escreva o passo').max(2000, 'Passo longo demais'),
      }),
    )
    .min(1, 'Adicione pelo menos um passo')
    .max(60, 'Use no máximo 60 passos'),
})

export type RecipeInput = z.infer<typeof recipeSchema>

export function emptyRecipe(submissionId: string): RecipeInput {
  return {
    submissionId,
    title: '',
    photoUrl: null,
    sourceType: 'MANUAL',
    sourceUrl: null,
    author: null,
    minutes: null,
    servings: 2,
    calories: null,
    protein: null,
    carbs: null,
    fat: null,
    lunchbox: false,
    meals: ['LUNCH', 'DINNER'],
    notes: null,
    folderId: null,
    ingredients: [{ name: '', quantity: '' }],
    steps: [{ text: '' }],
  }
}
