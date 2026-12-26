'use server'

import { revalidatePath } from 'next/cache'
import { findSwiftRegion } from '@/lib/markets/swift'
import { type PreferencesInput, preferencesSchema, toPreferences } from '@/lib/preferences'
import { prisma } from '@/lib/prisma'
import { runAction } from '@/lib/run-action'

export async function savePreferences(input: PreferencesInput) {
  return runAction<{ hasSwift: boolean }>(async (userId) => {
    const parsed = preferencesSchema.safeParse(input)

    if (!parsed.success) return { error: 'Confira as respostas e tente de novo.' }

    const preferences = toPreferences(parsed.data)
    const { cep } = preferences

    const saved = await prisma.preferences.findUnique({
      where: { userId },
      select: { cep: true, swiftRegion: true },
    })

    const isKnown = saved?.cep === cep && saved.swiftRegion !== null

    const swiftRegion =
      isKnown || !cep ? (saved?.swiftRegion ?? null) : await findSwiftRegion(cep).catch(() => null)

    const data = { ...preferences, swiftRegion: cep ? swiftRegion : null }

    await prisma.preferences.upsert({
      where: { userId },
      create: { ...data, userId },
      update: data,
    })

    revalidatePath('/', 'layout')

    const hasSwift = !cep || !preferences.markets.includes('SWIFT') || swiftRegion !== null

    return { data: { hasSwift } }
  }, 'Não foi possível salvar as preferências. Tente de novo.')
}
