import 'server-only'
import { cache } from 'react'
import { createIngredientBook } from './ingredients'
import { prisma } from './prisma'

export const loadCustomIngredients = cache((userId: string) =>
  prisma.customIngredient.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      photoUrl: true,
      defaultUnit: true,
      contains: true,
      containsChecked: true,
    },
  }),
)

export const loadIngredientBook = async (userId: string) =>
  createIngredientBook(await loadCustomIngredients(userId))
