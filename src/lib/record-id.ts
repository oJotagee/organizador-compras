import { z } from 'zod'

const idSchema = z.string().min(1).max(40)

export const isRecordId = (id: unknown): id is string => idSchema.safeParse(id).success
