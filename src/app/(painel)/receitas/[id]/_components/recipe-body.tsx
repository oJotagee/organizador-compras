'use client'

import { type ReactNode, useState } from 'react'

import type { RecipeDetail } from '../../_data-access/get-recipe'
import { AddToListButton } from './add-to-list-button'
import { IngredientList } from './ingredient-list'
import { PrepareButton } from './prepare-button'

type RecipeBodyProps = {
  recipe: Pick<RecipeDetail, 'servings' | 'ingredients'>
  prepare?: { recipeId: string; submissionId: string }
  children: ReactNode
}

export function RecipeBody({ recipe, prepare, children }: RecipeBodyProps) {
  const [servings, setServings] = useState(recipe.servings)

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <aside className="lg:order-2">
        <IngredientList
          ingredients={recipe.ingredients}
          baseServings={recipe.servings}
          servings={servings}
          onServingsChange={setServings}
        />
      </aside>
      <div className="grid content-start gap-10">
        {children}
        {prepare && (
          <div className="grid gap-2">
            <PrepareButton {...prepare} servings={servings} />
            <AddToListButton key={servings} {...prepare} servings={servings} />
          </div>
        )}
      </div>
    </div>
  )
}
