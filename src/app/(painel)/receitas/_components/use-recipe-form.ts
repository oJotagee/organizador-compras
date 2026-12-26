import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { type RecipeInput, recipeSchema } from './recipe-schema'

export function useRecipeForm(defaultValues: RecipeInput) {
  return useForm<RecipeInput>({ resolver: zodResolver(recipeSchema), defaultValues })
}
