import { z } from 'zod'

export const folderSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da pasta').max(40, 'Use no máximo 40 caracteres'),
})

export type FolderInput = z.infer<typeof folderSchema>
