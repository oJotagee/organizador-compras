import { ChevronLeftIcon, ClockIcon, FlameIcon, PencilIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { buttonVariants } from '@/components/ui/button'
import { creditLink, photoSource } from '@/lib/photo-url'
import { sourceLabel } from '@/lib/recipe-list'

import type { RecipeDetail } from '../../_data-access/get-recipe'

const ICON_LINK = buttonVariants({ variant: 'secondary', size: 'icon' })

export function RecipeHeader({ recipe }: { recipe: RecipeDetail }) {
  const {
    id,
    title,
    photoUrl,
    photoCredit,
    author,
    sourceType,
    sourceUrl,
    minutes,
    calories,
    lunchbox,
    portionCost,
  } = recipe

  const creditHref = photoCredit && creditLink(photoCredit)
  const origin = [author, sourceLabel(sourceType, sourceUrl)].filter(Boolean).join(', ')

  return (
    <header>
      <div className="mb-4 flex justify-between">
        <Link href="/receitas" aria-label="Voltar para Receitas" className={ICON_LINK}>
          <ChevronLeftIcon />
        </Link>
        <Link href={`/receitas/${id}/editar`} aria-label="Editar receita" className={ICON_LINK}>
          <PencilIcon />
        </Link>
      </div>
      {photoUrl && (
        <Image
          {...photoSource(photoUrl, 1600)}
          alt={`Foto de ${title}`}
          width={1024}
          height={576}
          priority
          sizes="(min-width: 1024px) 64rem, 100vw"
          className="mb-6 aspect-4/3 w-full rounded-3xl bg-card object-cover md:aspect-[21/9]"
        />
      )}
      {photoUrl && photoCredit && (
        <p className="-mt-4 mb-4 text-[0.8125rem] text-muted-foreground">
          {creditHref ? (
            <a
              href={creditHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center underline underline-offset-3"
            >
              {photoCredit}
            </a>
          ) : (
            photoCredit
          )}
        </p>
      )}
      <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance break-words">
        {title}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {sourceUrl ? (
          <a
            href={sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center underline underline-offset-3"
          >
            {origin}
          </a>
        ) : (
          origin
        )}
      </p>
      <p className="mt-2 flex flex-wrap gap-x-4.5 gap-y-1 text-[0.9375rem] text-muted-foreground">
        {minutes && (
          <span className="inline-flex items-center gap-1.5">
            <ClockIcon aria-hidden="true" className="size-4" />
            {minutes} min
          </span>
        )}
        {calories !== null && (
          <span className="inline-flex items-center gap-1.5">
            <FlameIcon aria-hidden="true" className="size-4" />
            {calories} kcal
          </span>
        )}
        {portionCost && <span className="text-price">{portionCost} por porção</span>}
        {lunchbox && <span>Boa para marmita</span>}
      </p>
    </header>
  )
}
