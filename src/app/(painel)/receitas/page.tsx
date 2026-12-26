import type { Metadata } from 'next'

import { PageContainer } from '../_components/page-container'
import { AddRecipeMenu } from './_components/add-recipe-menu'
import { DeleteFolderButton } from './_components/delete-folder-button'
import { RecipeFilters } from './_components/recipe-filters'
import { RecipeList } from './_components/recipe-list'
import { RecipeSearch } from './_components/recipe-search'
import { getFolders } from './_data-access/get-folders'
import { getRecipes } from './_data-access/get-recipes'

export const metadata: Metadata = { title: 'Receitas' }

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

export default async function RecipesPage({ searchParams }: PageProps<'/receitas'>) {
  const params = await searchParams

  const filters = {
    search: first(params.busca)?.slice(0, 120),
    folderId: first(params.pasta),
    lunchbox: first(params.marmita) === '1',
  }

  const [folders, { items, total }] = await Promise.all([getFolders(), getRecipes(filters)])

  const folder = folders.find(({ id }) => id === filters.folderId)

  return (
    <PageContainer>
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Receitas</h1>
        {total > 0 && <AddRecipeMenu />}
      </header>
      {(total > 0 || folders.length > 0) && (
        <>
          <RecipeSearch key={`${filters.folderId}-${filters.lunchbox}`} filters={filters} />
          <RecipeFilters filters={filters} folders={folders} />
        </>
      )}
      <RecipeList items={items} total={total} />
      {folder && (
        <div className="mt-8">
          <DeleteFolderButton id={folder.id} name={folder.name} />
        </div>
      )}
    </PageContainer>
  )
}
