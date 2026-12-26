import type { Metadata } from 'next'
import { formatMoney } from '@/lib/money'
import { DEFAULT_PREFERENCES } from '@/lib/preferences'
import { PageContainer } from '../_components/page-container'
import { PreferencesForm } from './_components/preferences-form'
import { getPreferences } from './_data-access/get-preferences'

export const metadata: Metadata = { title: 'Preferências' }

export default async function PreferencesPage() {
  const saved = await getPreferences()

  if (!saved) {
    return (
      <PageContainer>
        <PreferencesForm defaultValues={DEFAULT_PREFERENCES} />
      </PageContainer>
    )
  }

  const { avoid, cep, weeklyBudget, ...values } = saved

  return (
    <PageContainer>
      <PreferencesForm
        defaultValues={{
          ...values,
          avoidText: avoid.join(', '),
          cep: cep ?? '',
          budgetText: weeklyBudget ? formatMoney(weeklyBudget) : '',
        }}
      />
    </PageContainer>
  )
}
