import type { RecipeDetail } from '../../_data-access/get-recipe'

type NutritionProps = { recipe: Pick<RecipeDetail, 'calories' | 'protein' | 'carbs' | 'fat'> }

export function Nutrition({ recipe }: NutritionProps) {
  const { calories, protein, carbs, fat } = recipe

  const values = [
    { label: 'Calorias', value: calories, unit: '' },
    { label: 'Proteína', value: protein, unit: ' g' },
    { label: 'Carboidrato', value: carbs, unit: ' g' },
    { label: 'Gordura', value: fat, unit: ' g' },
  ].filter(({ value }) => value !== null)

  if (!values.length) return null

  return (
    <section>
      <h2 className="text-xl font-semibold tracking-tight">Nutrição por porção</h2>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {values.map(({ label, value, unit }) => (
          <div key={label} className="flex flex-col-reverse">
            <dt className="text-[0.8125rem] text-muted-foreground">{label}</dt>
            <dd className="text-lg font-semibold tabular-nums">
              {value}
              {unit}
            </dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[0.8125rem] text-muted-foreground">Valores estimados.</p>
    </section>
  )
}
