import { MinusIcon, PlusIcon } from 'lucide-react'

import { FoodPhoto } from '@/components/food-photo'
import { Button } from '@/components/ui/button'
import { scaleText } from '@/lib/quantity'

import type { RecipeDetail } from '../../_data-access/get-recipe'

type IngredientListProps = {
  ingredients: RecipeDetail['ingredients']
  baseServings: number
  servings: number
  onServingsChange: (servings: number) => void
}

export function IngredientList(props: IngredientListProps) {
  const { ingredients, baseServings, servings, onServingsChange } = props

  return (
    <section>
      <header className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-xl font-semibold tracking-tight">Ingredientes</h2>
        <div className="flex items-center gap-1">
          <Button
            variant="secondary"
            size="icon"
            aria-label="Menos porções"
            disabled={servings === 1}
            onClick={() => onServingsChange(servings - 1)}
          >
            <MinusIcon />
          </Button>
          <output className="min-w-21 text-center text-sm font-semibold">
            {servings} {servings === 1 ? 'porção' : 'porções'}
          </output>
          <Button
            variant="secondary"
            size="icon"
            aria-label="Mais porções"
            disabled={servings === 50}
            onClick={() => onServingsChange(servings + 1)}
          >
            <PlusIcon />
          </Button>
        </div>
      </header>
      <ul>
        {ingredients.map(({ id, name, photo, originalText, isOwned }) => (
          <li key={id} className="flex items-center gap-3.5 border-b py-2 last:border-b-0">
            <FoodPhoto name={name} photo={photo} size={52} />
            <span className="min-w-0 flex-1">
              <span className="block font-medium break-words">{name}</span>
              {isOwned && (
                <span className="block text-[0.8125rem] text-muted-foreground">
                  Você tem em casa
                </span>
              )}
            </span>
            <strong className="max-w-[45%] text-right font-semibold break-words tabular-nums">
              {scaleText(originalText, servings / baseServings)}
            </strong>
          </li>
        ))}
      </ul>
    </section>
  )
}
