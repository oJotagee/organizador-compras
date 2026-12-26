import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { todayInSaoPaulo } from '@/lib/expiry'
import { dayLabels } from '@/lib/planned-meal'
import { weekFrom } from '@/lib/week'
import { PageContainer } from '../../_components/page-container'
import { SaveRecipeButton } from '../../_components/save-recipe-button'
import { getRecipe } from '../_data-access/get-recipe'
import { Nutrition } from './_components/nutrition'
import { PlanButton } from './_components/plan-button'
import { RecipeBody } from './_components/recipe-body'
import { RecipeHeader } from './_components/recipe-header'
import { StepList } from './_components/step-list'

type RecipePageProps = PageProps<'/receitas/[id]'>

export async function generateMetadata({ params }: RecipePageProps): Promise<Metadata> {
  const recipe = await getRecipe((await params).id)

  return { title: recipe?.title ?? 'Receita não encontrada' }
}

export default async function RecipePage({ params }: RecipePageProps) {
  const recipe = await getRecipe((await params).id)

  if (!recipe) notFound()

  const today = todayInSaoPaulo(new Date())

  const days = weekFrom(today).map((date) => {
    const { long, number } = dayLabels(date, today)

    return { value: date, label: `${long}, ${number}` }
  })

  return (
    <PageContainer>
      <RecipeHeader recipe={recipe} />
      <div className="mt-5 flex flex-wrap gap-2">
        {!recipe.inLibrary && <SaveRecipeButton id={recipe.id} />}
        <PlanButton recipeId={recipe.id} days={days} />
      </div>
      <RecipeBody
        key={recipe.servings}
        recipe={recipe}
        prepare={{ recipeId: recipe.id, submissionId: crypto.randomUUID() }}
      >
        <StepList steps={recipe.steps} />
        {recipe.notes && (
          <section>
            <h2 className="text-xl font-semibold tracking-tight">Observações</h2>
            <p className="mt-2 max-w-prose leading-relaxed break-words whitespace-pre-line">
              {recipe.notes}
            </p>
          </section>
        )}
        <Nutrition recipe={recipe} />
      </RecipeBody>
    </PageContainer>
  )
}
