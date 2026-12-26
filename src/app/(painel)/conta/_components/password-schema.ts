import { z } from 'zod'

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Informe a senha atual').max(128),
    newPassword: z
      .string()
      .min(10, 'Use pelo menos 10 caracteres')
      .max(128, 'Use no máximo 128 caracteres'),
    confirmPassword: z.string().min(1, 'Repita a nova senha').max(128),
  })
  .refine(({ currentPassword, newPassword }) => currentPassword !== newPassword, {
    message: 'A nova senha precisa ser diferente da atual',
    path: ['newPassword'],
  })
  .refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, {
    message: 'As senhas não são iguais',
    path: ['confirmPassword'],
  })

export type PasswordInput = z.infer<typeof passwordSchema>
