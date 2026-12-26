import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { buttonVariants } from '@/components/ui/button'
import { getCatalogRecipe } from '@/lib/catalog'
import { photoSource } from '@/lib/photo-url'
import { BackHeader } from '../../_components/back-header'
import { BlockReasons } from '../../_components/block-reasons'
import { PageContainer } from '../../_components/page-container'
import { SaveRecipeButton } from '../../_components/save-recipe-button'
import { Nutrition } from '../../receitas/[id]/_components/nutrition'
import { RecipeBody } from '../../receitas/[id]/_components/recipe-body'
import { StepList } from '../../receitas/[id]/_components/step-list'
import { getCatalogDetail } from './_data-access/get-catalog-detail'

type CatalogPageProps = PageProps<'/explorar/[slug]'>

export async function generateMetadata({ params }: CatalogPageProps): Promise<Metadata> {
  return { title: getCatalogRecipe((await params).slug)?.title ?? 'Receita não encontrada' }
}

export default async function CatalogRecipePage({ params }: CatalogPageProps) {
  const recipe = await getCatalogDetail((await params).slug)

  if (!recipe) notFound()

  const { slug, title, photo, credit, minutes, lunchbox, savedId, reasons } = recipe

  const tips = [
    { label: 'Ponto certo', text: recipe.doneness },
    { label: 'Erro comum', text: recipe.mistake },
    { label: 'Como guardar', text: recipe.storage },
  ].filter(({ text }) => text)

  return (
    <PageContainer>
      <BackHeader title={title} href="/explorar" label="Voltar para Explorar" />
      {photo && (
        <Image
          {...photoSource(photo, 1080)}
          alt={`Foto de ${title}`}
          width={1024}
          height={576}
          priority
          sizes="(min-width: 1024px) 64rem, 100vw"
          className="aspect-4/3 w-full rounded-3xl bg-card object-cover md:aspect-[21/9]"
        />
      )}
      {credit && (
        <p className="mt-2 text-[0.8125rem] text-muted-foreground">
          <a
            href={credit.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-3"
          >
            Foto de {credit.author}, {credit.license}
          </a>
        </p>
      )}
      <p className="mt-2 text-muted-foreground">
        {minutes} min{lunchbox && ', boa para marmita'}
      </p>
      <div className="mt-5 grid gap-5">
        <BlockReasons reasons={reasons} />
        <div>
          {savedId ? (
            <Link href={`/receitas/${savedId}`} className={buttonVariants({ size: 'lg' })}>
              Abrir minha receita
            </Link>
          ) : (
            <SaveRecipeButton slug={slug} />
          )}
        </div>
      </div>
      <RecipeBody recipe={recipe}>
        <StepList steps={recipe.steps} />
        <section>
          <h2 className="text-xl font-semibold tracking-tight">Para dar certo</h2>
          <dl className="mt-3 grid gap-4">
            {tips.map(({ label, text }) => (
              <div key={label}>
                <dt className="font-semibold">{label}</dt>
                <dd className="mt-0.5 max-w-prose leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <Nutrition recipe={recipe} />
      </RecipeBody>
    </PageContainer>
  )
}
