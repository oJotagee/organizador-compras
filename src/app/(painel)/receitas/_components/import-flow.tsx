'use client'

import { useState } from 'react'

import type { ImportedRecipe } from '@/lib/import/recipe-draft'

import type { CustomIngredient } from '@/lib/ingredients'
import { ImportForm } from './import-form'
import type { ImportType } from './import-schema'
import { RecipeForm } from './recipe-form'
import type { RecipeInput } from './recipe-schema'

type ImportFlowProps = {
  type: ImportType
  linkHint: string
  submissionId: string
  folders: { id: string; name: string }[]
  custom: CustomIngredient[]
}

const toRecipeInput = (recipe: ImportedRecipe, submissionId: string): RecipeInput => ({
  ...recipe,
  submissionId,
  folderId: null,
  notes: null,
  servings: recipe.servings ?? Number.NaN,
  steps: recipe.steps.length ? recipe.steps : [{ text: '' }],
})

export function ImportFlow({ type, linkHint, submissionId, folders, custom }: ImportFlowProps) {
  const [values, setValues] = useState<RecipeInput | null>(null)

  if (!values) {
    return (
      <ImportForm
        type={type}
        linkHint={linkHint}
        onImported={(recipe) => setValues(toRecipeInput(recipe, submissionId))}
      />
    )
  }

  return (
    <>
      <p role="status" className="mb-7 max-w-2xl rounded-2xl bg-card px-4 py-3 text-sm">
        Confira antes de salvar. O que não estava no conteúdo ficou em branco, e a nutrição é uma
        estimativa.
      </p>
      <RecipeForm defaultValues={values} folders={folders} custom={custom} />
    </>
  )
}
