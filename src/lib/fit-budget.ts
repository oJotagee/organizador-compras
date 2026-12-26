type BudgetLine = { key: string; meals: number[]; offer: { cents: number } | null }

export function fitBudget(lines: BudgetLine[], limit: number) {
  const priced = lines
    .flatMap(({ key, meals, offer }) => (offer ? [{ key, meals, cents: offer.cents }] : []))
    .toSorted((a, b) => (a.meals[0] ?? Infinity) - (b.meals[0] ?? Infinity) || 0)

  const meals = [...new Set(priced.flatMap((line) => line.meals))].toSorted((a, b) => a - b)

  const bundles = [
    ...meals.map((meal) => priced.filter((line) => line.meals.includes(meal))),
    ...priced.map((line) => [line]),
  ]

  const chosen = new Set<string>()

  let left = limit

  for (const bundle of bundles) {
    const added = bundle.filter(({ key }) => !chosen.has(key))
    const cost = added.reduce((sum, { cents }) => sum + cents, 0)

    if (cost > left) continue

    left -= cost

    for (const { key } of added) chosen.add(key)
  }

  return chosen
}
