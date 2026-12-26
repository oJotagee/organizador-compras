import { ClockIcon } from 'lucide-react'
import Link from 'next/link'

import { FoodPhoto } from '@/components/food-photo'
import { sourceLabel } from '@/lib/recipe-list'

import type { RecipeRowData } from '../_data-access/get-recipes'

export function RecipeRow({ recipe }: { recipe: RecipeRowData }) {
  const { id, title, photoUrl, sourceType, sourceUrl, minutes, calories, portionCost } = recipe

  return (
    <li className="border-b">
      <Link
        href={`/receitas/${id}`}
        className="flex items-center gap-4 rounded-xl py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <FoodPhoto
          name={title}
          photo={photoUrl}
          size={96}
          className="rounded-2xl bg-card object-cover"
        />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 leading-snug font-semibold break-words">{title}</span>
          <span className="mt-0.5 block truncate text-[0.8125rem] text-muted-foreground">
            {sourceLabel(sourceType, sourceUrl)}
          </span>
          <span className="mt-2 flex flex-wrap gap-x-3 text-[0.8125rem] text-muted-foreground">
            {minutes && (
              <span className="inline-flex items-center gap-1">
                <ClockIcon aria-hidden="true" className="size-4" />
                {minutes} min
              </span>
            )}
            {calories !== null && <span>{calories} kcal</span>}
            {portionCost && <span className="text-price">{portionCost} por porção</span>}
          </span>
        </span>
      </Link>
    </li>
  )
}
