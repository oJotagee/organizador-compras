import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { BackHeader } from '../../../_components/back-header'
import { PageContainer } from '../../../_components/page-container'
import { getCustomIngredients } from '../../../_data-access/get-custom-ingredients'
import { RecipeForm } from '../../_components/recipe-form'
import { getFolders } from '../../_data-access/get-folders'
import { getRecipe } from '../../_data-access/get-recipe'
import { DeleteRecipeButton } from '../_components/delete-recipe-button'

export const metadata: Metadata = { title: 'Editar receita' }

export default async function EditRecipePage({ params }: PageProps<'/receitas/[id]/editar'>) {
  const { id: recipeId } = await params

  const [recipe, folders, custom] = await Promise.all([
    getRecipe(recipeId),
    getFolders(),
    getCustomIngredients(),
  ])

  if (!recipe) notFound()

  const { id, ingredients, steps, ...values } = recipe

  return (
    <PageContainer>
      <BackHeader title="Editar receita" href={`/receitas/${id}`} label="Voltar para a receita" />
      <RecipeForm
        recipeId={id}
        folders={folders}
        custom={custom}
        defaultValues={{
          ...values,
          ingredients: ingredients.map(({ name, originalText }) => ({
            name,
            quantity: originalText,
          })),
          steps: steps.map(({ text }) => ({ text })),
        }}
      />
      <div className="mt-10 border-t pt-7">
        <DeleteRecipeButton id={id} title={recipe.title} />
      </div>
    </PageContainer>
  )
}
