'use server'

import { revalidatePath } from 'next/cache'
import { loadCustomIngredients } from '@/lib/custom-ingredients'
import { createIngredientBook, ingredientNameKey } from '@/lib/ingredients'
import { prisma } from '@/lib/prisma'
import { isUniqueViolation } from '@/lib/prisma-errors'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'
import { type IngredientInput, ingredientSchema } from '../_components/ingredient-schema'
import { linkIngredient, unlinkIngredient } from './ingredient-links'

const REPEATED = 'Esse ingrediente já existe.'

export async function saveCustomIngredient(input: IngredientInput, id: string | null = null) {
  return runAction(async (userId) => {
    const parsed = ingredientSchema.safeParse(input)

    if (!parsed.success || (id !== null && !isRecordId(id))) {
      return { error: 'Confira os campos e tente de novo.' }
    }

    const { containsNone, ...fields } = parsed.data
    const others = (await loadCustomIngredients(userId)).filter((item) => item.id !== id)

    if (createIngredientBook(others).find(fields.name)) return { error: REPEATED }

    const data = {
      ...fields,
      nameKey: ingredientNameKey(fields.name),
      containsChecked: containsNone || fields.contains.length > 0,
    }

    try {
      const isSaved = await prisma.$transaction(async (tx) => {
        if (id) {
          const { count } = await tx.customIngredient.updateMany({ where: { id, userId }, data })

          if (!count) return false

          await unlinkIngredient(tx, userId, id)
        }

        const saved = id
          ? await tx.customIngredient.findUniqueOrThrow({ where: { id } })
          : await tx.customIngredient.create({ data: { ...data, userId } })

        await linkIngredient(tx, userId, saved)

        return true
      })

      if (!isSaved) return { error: 'Esse ingrediente não existe mais.' }
    } catch (error) {
      if (isUniqueViolation(error)) return { error: REPEATED }

      throw error
    }

    revalidatePath('/', 'layout')

    return {}
  }, 'Não foi possível salvar o ingrediente. Tente de novo.')
}
