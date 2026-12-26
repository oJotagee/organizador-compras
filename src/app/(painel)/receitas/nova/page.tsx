import type { Metadata } from 'next'

import { BackHeader } from '../../_components/back-header'
import { PageContainer } from '../../_components/page-container'
import { getCustomIngredients } from '../../_data-access/get-custom-ingredients'
import { RecipeForm } from '../_components/recipe-form'
import { emptyRecipe } from '../_components/recipe-schema'
import { getFolders } from '../_data-access/get-folders'

export const metadata: Metadata = { title: 'Nova receita' }

export default async function NewRecipePage() {
  const [folders, custom] = await Promise.all([getFolders(), getCustomIngredients()])

  return (
    <PageContainer>
      <BackHeader title="Nova receita" href="/receitas" label="Voltar para Receitas" />
      <RecipeForm
        defaultValues={emptyRecipe(crypto.randomUUID())}
        folders={folders}
        custom={custom}
      />
    </PageContainer>
  )
}
