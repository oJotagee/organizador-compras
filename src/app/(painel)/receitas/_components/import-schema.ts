import { z } from 'zod'

const originalLink = z
  .url({ protocol: /^https?$/ })
  .max(2000)
  .optional()
  .catch(undefined)

export const importSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('link'),
    link: z.string().trim().min(1, 'Cole o link da receita').max(2000, 'Link longo demais'),
  }),
  z.object({
    type: z.literal('text'),
    link: originalLink,
    text: z
      .string()
      .trim()
      .min(10, 'Cole o texto completo da receita')
      .max(20_000, 'Texto longo demais. Cole só a receita.'),
  }),
  z.object({
    type: z.literal('photo'),
    link: originalLink,
    photo: z.file('Escolha uma foto').min(1, 'Escolha uma foto'),
  }),
])

export type ImportType = z.infer<typeof importSchema>['type']
