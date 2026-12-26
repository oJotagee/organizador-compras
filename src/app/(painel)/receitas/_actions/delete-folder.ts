'use server'

import { revalidatePath } from 'next/cache'

import { prisma } from '@/lib/prisma'
import { isRecordId } from '@/lib/record-id'
import { runAction } from '@/lib/run-action'

export async function deleteFolder(id: string) {
  return runAction(async (userId) => {
    if (!isRecordId(id)) return { error: 'Pasta inválida.' }

    await prisma.folder.deleteMany({ where: { id, userId } })

    revalidatePath('/receitas')

    return {}
  }, 'Não foi possível excluir a pasta. Tente de novo.')
}
