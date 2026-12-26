import type { Metadata } from 'next'
import Form from 'next/form'
import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { BASIC_RECIPES } from '@/data/basic-recipes'
import { PageContainer } from '../_components/page-container'
import { CreateMoreButton } from './_components/create-more-button'
import { FillPhotosButton } from './_components/fill-photos-button'
import { RecipeShelf } from './_components/recipe-shelf'
import { getExplore } from './_data-access/get-explore'

export const metadata: Metadata = { title: 'Explorar' }

export const maxDuration = 120

const BASIC_GROUPS = new Set(BASIC_RECIPES.map(({ group }) => group))

export default async function ExplorePage({ searchParams }: PageProps<'/explorar'>) {
  const search = (await searchParams).busca?.toString().slice(0, 120) ?? ''
  const { groups, picks, hasDiet, suggestions, missingPhotos, hasPreferences } =
    await getExplore(search)

  const basics = groups.filter(([group]) => BASIC_GROUPS.has(group))
  const others = groups.filter(([group]) => !BASIC_GROUPS.has(group))
  const isEmpty = search && !groups.length && !suggestions.length

  return (
    <PageContainer>
      <h1 className="text-3xl font-bold tracking-tight">Explorar</h1>
      <Form action="/explorar" className="mt-4">
        <Input
          key={search}
          type="search"
          name="busca"
          enterKeyHint="search"
          defaultValue={search}
          placeholder="Buscar receita"
          aria-label="Buscar receita"
        />
      </Form>
      {isEmpty && (
        <div role="status" className="py-12 text-center">
          <h2 className="font-semibold">Nenhuma receita encontrada</h2>
          <p className="mt-1 text-muted-foreground">Tente outro nome, como frango ou arroz.</p>
        </div>
      )}
      {picks.length > 0 && (
        <section className="mt-8">
          <h2 className="text-2xl font-bold tracking-tight">
            {hasDiet ? 'Para a sua dieta' : 'Combinam com você'}
          </h2>
          <p className="mt-1 max-w-prose text-muted-foreground">
            {hasDiet
              ? 'Sem os alimentos que você marcou nas preferências. Confira sempre os rótulos.'
              : 'Seguem os estilos, as carnes e os aparelhos das suas preferências.'}
          </p>
          <div className="-mt-3">
            <RecipeShelf title="Sugestões para você" cards={picks} />
          </div>
        </section>
      )}
      {(!search || suggestions.length > 0) && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">Criadas pela IA</h2>
          <p className="mt-1 mb-4 max-w-prose text-muted-foreground">
            Usam primeiro o que há na geladeira e cabem no orçamento da semana. As fotos são
            ilustrativas.
          </p>
          {hasPreferences ? (
            <CreateMoreButton />
          ) : (
            <Link href="/preferencias" className={buttonVariants({ variant: 'secondary' })}>
              Preencher preferências
            </Link>
          )}
          {missingPhotos > 0 && <FillPhotosButton count={missingPhotos} />}
          {suggestions.length > 0 && (
            <div className="-mt-3">
              <RecipeShelf title="Criadas para você" cards={suggestions} />
            </div>
          )}
        </section>
      )}
      {basics.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">Receitas básicas</h2>
          <p className="mt-1 text-muted-foreground">O ponto certo e o erro comum de cada uma.</p>
          <div className="-mt-3">
            {basics.map(([group, cards]) => (
              <RecipeShelf key={group} title={group} cards={cards} />
            ))}
          </div>
        </section>
      )}
      {others.length > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight">Ideias para a semana</h2>
          <div className="-mt-3">
            {others.map(([group, cards]) => (
              <RecipeShelf key={group} title={group} cards={cards} />
            ))}
          </div>
        </section>
      )}
    </PageContainer>
  )
}
