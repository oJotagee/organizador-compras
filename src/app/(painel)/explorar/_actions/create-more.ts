'use server'

import { revalidatePath } from 'next/cache'
import { createRecipes } from '@/lib/ai/create-recipes'
import { chooseDrafts, mealBudget } from '@/lib/choose-drafts'
import { todayInSaoPaulo } from '@/lib/expiry'
import { withGenerationLock } from '@/lib/generation-lock'
import { loadCandidates } from '@/lib/load-candidates'
import { loadPreferences } from '@/lib/load-preferences'
import { loadShelf } from '@/lib/load-shelf'
import { toDate } from '@/lib/planned-meal'
import { prisma } from '@/lib/prisma'
import { formatQuantity } from '@/lib/quantity'
import { loadUsedPhotos } from '@/lib/recipe-photos'
import { runAction } from '@/lib/run-action'
import { toRecipeCreate, withPhoto } from '@/lib/store-recipe'

const IDEAS = ['Almoço em marmita', 'Almoço em marmita', 'Jantar rápido', 'Café da manhã']

const FROM_HOME = ['Almoço em marmita', 'Jantar', 'Jantar', 'Jantar rápido'].map(
  (meal) => `${meal}, feito principalmente com o que está em "geladeira"`,
)

export async function createMore(fromHome = false) {
  return runAction<{ created: number; withoutPhoto: number }>(async (userId) => {
    const preferences = await loadPreferences(userId)

    if (!preferences) return { error: 'Preencha as preferências primeiro.' }

    const today = toDate(todayInSaoPaulo(new Date()))

    const rows = await prisma.pantryItem.findMany({
      where: { userId, OR: [{ expiresAt: null }, { expiresAt: { gte: today } }] },
      select: { name: true, ingredientKey: true, quantity: true, unit: true },
      orderBy: { expiresAt: { sort: 'asc', nulls: 'last' } },
      take: 60,
    })

    if (fromHome && !rows.length) {
      return { error: 'Cadastre primeiro o que você tem, em Mercearia, Em casa.' }
    }

    const stock = rows.map((row) => ({ ...row, quantity: row.quantity?.toNumber() ?? null }))

    return withGenerationLock(userId, async () => {
      const [{ book, candidates }, { shelf }] = await Promise.all([
        loadCandidates(userId),
        loadShelf(userId),
      ])

      const knownTitles = candidates.map(({ title }) => title)
      const maxCents = fromHome ? mealBudget(preferences) : null

      const drafts = await createRecipes({
        requests: fromHome ? FROM_HOME : IDEAS,
        preferences,
        pantry: stock.map(({ name, quantity, unit }) =>
          quantity && unit ? `${name}, ${formatQuantity({ value: quantity, unit })}` : name,
        ),
        knownTitles: knownTitles.slice(0, 150),
        maxCents,
      })

      const chosen = chooseDrafts({
        drafts,
        preferences,
        book,
        knownTitles,
        home: fromHome ? { stock, shelf, maxCents } : undefined,
      })

      if (!chosen.length) {
        return {
          error: fromHome
            ? 'Nenhuma receita nova coube no que você tem, no orçamento e nas preferências. Tente de novo.'
            : 'Nenhuma receita criada respeitou suas preferências. Tente de novo.',
        }
      }

      const used = await loadUsedPhotos(userId)

      const photos = await Promise.all(
        chosen.map(async (recipe) => {
          const { input, photoCredit } = await withPhoto(recipe, used)

          await prisma.recipe.create({
            data: toRecipeCreate(userId, input, book, { inLibrary: false, photoCredit }),
          })

          return input.photoUrl
        }),
      )

      revalidatePath('/explorar')

      return {
        data: { created: chosen.length, withoutPhoto: photos.filter((photo) => !photo).length },
      }
    })
  }, 'Não consegui criar receitas agora. Tente de novo em alguns minutos.')
}
