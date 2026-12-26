import { z } from 'zod'

const appSchema = z.object({ DATABASE_URL: z.string().min(1) })

const cloudinarySchema = z.object({
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
})

const openaiSchema = z.object({
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().min(1),
})

const unsplashSchema = z.object({ UNSPLASH_ACCESS_KEY: z.string().min(1) })

function read<T extends z.ZodType>(schema: T): z.infer<T> {
  const result = schema.safeParse(process.env)

  if (result.success) return result.data

  const names = result.error.issues.map((issue) => issue.path.join('.')).join(', ')

  throw new Error(`Variáveis de ambiente ausentes ou inválidas: ${names}`)
}

export const appEnv = () => read(appSchema)

export const cloudinaryEnv = () => read(cloudinarySchema)

export const unsplashEnv = () => read(unsplashSchema)

export const openaiEnv = () => read(openaiSchema)
