'use server'

import { revalidatePath } from 'next/cache'

import { prisma } from '@/lib/prisma'
import { isUniqueViolation } from '@/lib/prisma-errors'
import { runAction } from '@/lib/run-action'

import { type FolderInput, folderSchema } from '../_components/folder-schema'

export async function createFolder(input: FolderInput) {
  return runAction<{ id: string }>(async (userId) => {
    const parsed = folderSchema.safeParse(input)

    if (!parsed.success) return { error: 'Informe um nome de até 40 caracteres.' }

    try {
      const folder = await prisma.folder.create({
        data: { ...parsed.data, userId },
        select: { id: true },
      })

      revalidatePath('/receitas')

      return { data: folder }
    } catch (error) {
      if (isUniqueViolation(error)) return { error: 'Você já tem uma pasta com esse nome.' }

      throw error
    }
  }, 'Não foi possível criar a pasta. Tente de novo.')
}
