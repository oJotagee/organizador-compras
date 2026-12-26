import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty'

import type { RecipeRowData } from '../_data-access/get-recipes'
import { AddRecipeMenu } from './add-recipe-menu'
import { RecipeRow } from './recipe-row'

export function RecipeList({ items, total }: { items: RecipeRowData[]; total: number }) {
  if (total === 0) {
    return (
      <Empty className="mt-10">
        <EmptyHeader>
          <EmptyTitle>Nenhuma receita ainda</EmptyTitle>
          <EmptyDescription>
            Cole o link de um vídeo, mande um print ou escreva a sua.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <AddRecipeMenu />
        </EmptyContent>
      </Empty>
    )
  }

  return (
    <>
      <p role="status" className="mt-5 text-sm text-muted-foreground">
        {items.length} {items.length === 1 ? 'receita' : 'receitas'}
      </p>
      {items.length > 0 ? (
        <ul className="mt-1 md:grid md:grid-cols-2 md:gap-x-10">
          {items.map((recipe) => (
            <RecipeRow key={recipe.id} recipe={recipe} />
          ))}
        </ul>
      ) : (
        <div className="py-12 text-center">
          <h2 className="font-semibold">Nenhuma receita encontrada</h2>
          <p className="mt-1 text-muted-foreground">Tente outro nome ou escolha Todas.</p>
        </div>
      )}
    </>
  )
}
