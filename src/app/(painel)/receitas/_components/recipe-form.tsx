'use client'

import { useMutation } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { FormProvider } from 'react-hook-form'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { unwrap } from '@/lib/action-result'

import type { CustomIngredient } from '@/lib/ingredients'
import { PhotoField } from '../../_components/photo-field'
import { createRecipe } from '../_actions/create-recipe'
import { updateRecipe } from '../_actions/update-recipe'
import { IngredientFields } from './ingredient-fields'
import { NumberField } from './number-field'
import { RecipeBasics } from './recipe-basics'
import type { RecipeInput } from './recipe-schema'
import { StepFields } from './step-fields'
import { useRecipeForm } from './use-recipe-form'

type RecipeFormProps = {
  defaultValues: RecipeInput
  folders: { id: string; name: string }[]
  custom: CustomIngredient[]
  recipeId?: string
}

export function RecipeForm({ defaultValues, folders, custom, recipeId }: RecipeFormProps) {
  const router = useRouter()

  const form = useRecipeForm(defaultValues)

  const [isUploading, setIsUploading] = useState(false)

  const save = useMutation({
    mutationFn: (values: RecipeInput) =>
      unwrap(recipeId ? updateRecipe(recipeId, values) : createRecipe(values)),
    onSuccess: ({ id }) => {
      toast.success('Receita salva.')

      router.replace(`/receitas/${id}`)
    },
    onError: (error) => toast.error(error.message),
  })

  const isPending = save.isPending || save.isSuccess

  return (
    <FormProvider {...form}>
      <form
        method="post"
        onSubmit={form.handleSubmit(
          (values) => save.mutate(values),
          () => toast.error('Confira os campos destacados.'),
        )}
        noValidate
        className="grid max-w-2xl gap-10"
      >
        <PhotoField alt="Foto da receita" onPendingChange={setIsUploading} />
        <RecipeBasics folders={folders} />
        <IngredientFields custom={custom} />
        <StepFields />
        <section>
          <h2 className="text-xl font-semibold tracking-tight">Nutrição por porção (opcional)</h2>
          <div className="mt-4 grid grid-cols-2 items-start gap-4 md:grid-cols-4">
            <NumberField name="calories" label="Calorias" />
            <NumberField name="protein" label="Proteína (g)" />
            <NumberField name="carbs" label="Carboidrato (g)" />
            <NumberField name="fat" label="Gordura (g)" />
          </div>
        </section>
        <Button type="submit" size="lg" disabled={isPending || isUploading}>
          {isPending ? 'Salvando...' : 'Salvar receita'}
        </Button>
      </form>
    </FormProvider>
  )
}
