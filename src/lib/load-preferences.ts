import 'server-only'
import { formatMoney } from './money'
import { type Preferences, preferencesSchema, toPreferences } from './preferences'
import { prisma } from './prisma'

export async function loadPreferences(userId: string): Promise<Preferences | null> {
  const row = await prisma.preferences.findUnique({ where: { userId } })

  if (!row) return null

  return toPreferences(
    preferencesSchema.parse({
      ...row,
      avoidText: row.avoid.join('\n'),
      cep: row.cep ?? '',
      budgetText: row.weeklyBudget ? formatMoney(row.weeklyBudget) : '',
    }),
  )
}
