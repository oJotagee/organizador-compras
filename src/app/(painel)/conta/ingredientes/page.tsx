import type { Metadata } from 'next'
import { BackHeader } from '../../_components/back-header'
import { PageContainer } from '../../_components/page-container'
import { getCustomIngredients } from '../../_data-access/get-custom-ingredients'
import { CustomIngredientList } from './_components/custom-ingredient-list'

export const metadata: Metadata = { title: 'Meus ingredientes' }

export default async function CustomIngredientsPage() {
  const ingredients = await getCustomIngredients()

  return (
    <PageContainer>
      <BackHeader title="Meus ingredientes" href="/conta" label="Voltar para Conta" />
      <CustomIngredientList ingredients={ingredients} />
    </PageContainer>
  )
}
