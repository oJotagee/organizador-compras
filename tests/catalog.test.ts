import { expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { recipeSchema } from '@/app/(painel)/receitas/_components/recipe-schema'
import { BASIC_RECIPES } from '@/data/basic-recipes'
import {
  CATALOG,
  catalogCredit,
  catalogPhoto,
  catalogPhotoCredit,
  toCandidate,
  toCatalogInput,
  withCurrentPhoto,
} from '@/lib/catalog'
import { createIngredientBook } from '@/lib/ingredients'
import { creditLink, UNSPLASH_PHOTOS } from '@/lib/photo-url'
import { DEFAULT_PREFERENCES, toPreferences } from '@/lib/preferences'
import { parseQuantity } from '@/lib/quantity'
import { planWeek, rejectionsOf, weekFrom } from '@/lib/week'

const book = createIngredientBook([])

const LOOSE = /^(a gosto(, opcional)?|\d+(\/\d+)? (dentes?|folhas?|ramos?|maços?|pitadas?))$/

test('tem as básicas pedidas e o lote do Explorar', () => {
  expect(BASIC_RECIPES).toHaveLength(29)
  expect(CATALOG).toHaveLength(98)
  expect(new Set(CATALOG.map(({ slug }) => slug)).size).toBe(CATALOG.length)

  const explore = CATALOG.slice(BASIC_RECIPES.length)

  expect(explore.filter(({ lunchbox }) => lunchbox).length).toBeGreaterThanOrEqual(12)
  expect(
    explore.filter(({ meals }) => meals.includes('BREAKFAST') || meals.includes('SNACK')).length,
  ).toBeGreaterThanOrEqual(6)
})

test('só refeição completa ocupa almoço e jantar', () => {
  const SIDES =
    'arroz-branco arroz-integral feijao-carioca feijao-preto batata-frita batata-chips batata-esmagada ' +
    'frango-grelhado bife-acebolado carne-de-panela linguica-frita salmao-grelhado peixe-frito'

  expect(
    CATALOG.filter(({ slug, meals }) => SIDES.split(' ').includes(slug) && meals.length > 0),
  ).toEqual([])
})

test('as leves servem para quem não pode lactose, e há o bastante para a semana', () => {
  const preferences = toPreferences({ ...DEFAULT_PREFERENCES, lactoseFree: true })

  const fits = CATALOG.filter(
    (recipe) => !rejectionsOf(toCandidate(recipe), preferences, book).length,
  )

  const light = CATALOG.filter(({ group }) => group === 'Leves e sem lactose')

  expect(light.filter((recipe) => !fits.includes(recipe))).toEqual([])

  const { missing } = planWeek({
    days: weekFrom('2026-12-28'),
    kept: [],
    previous: [],
    expiringKeys: [],
    seed: 'a',
    candidates: CATALOG.map(toCandidate),
    preferences,
    book,
  })

  expect(missing).toEqual([])
})

test('todo ingrediente é reconhecido e toda quantidade é entendida', () => {
  const rows = CATALOG.flatMap(({ slug, ingredients }) =>
    ingredients.map(([name, quantity]) => ({ slug, name, quantity })),
  )

  expect(rows.filter(({ name }) => !book.find(name))).toEqual([])
  expect(rows.filter(({ quantity }) => !parseQuantity(quantity) && !LOOSE.test(quantity))).toEqual(
    [],
  )
})

test('nenhuma marmita é fritura e toda básica ensina o ponto', () => {
  const fried = CATALOG.filter(
    ({ lunchbox, steps }) => lunchbox && /aqueça o óleo a|frite/i.test(steps.join(' ')),
  )

  expect(fried).toEqual([])
  expect(BASIC_RECIPES.filter(({ doneness, mistake }) => !doneness || !mistake)).toEqual([])
})

test('toda receita passa pelas regras de receita e a foto existe', () => {
  for (const recipe of CATALOG) {
    expect(recipeSchema.safeParse(toCatalogInput(recipe)).error?.issues).toBeUndefined()

    const photo = catalogPhoto(recipe.slug)

    if (photo?.startsWith(UNSPLASH_PHOTOS)) {
      expect(creditLink(catalogPhotoCredit(recipe.slug) ?? '')).toBe(catalogCredit(recipe.slug).url)
    } else if (photo) {
      expect(existsSync(`public${photo}`)).toBe(true)
    }
  }
})

test('receita do app salva mostra a foto atual, e a foto enviada continua', () => {
  type Saved = Parameters<typeof withCurrentPhoto>[0] & { photoCredit: string | null }

  const saved = { submissionId: 'catalogo:arroz-branco', photoCredit: null }
  const old: Saved = { ...saved, photoUrl: '/receitas/arroz-branco.webp' }
  const current = catalogPhoto('arroz-branco')

  expect(withCurrentPhoto(old).photoUrl).toBe(current)
  expect(withCurrentPhoto(old).photoCredit).toBe(catalogPhotoCredit('arroz-branco'))
  expect(withCurrentPhoto<Saved>({ ...saved, photoUrl: null }).photoUrl).toBe(current)

  const own = { ...saved, photoUrl: 'https://res.cloudinary.com/x/foto.jpg' }
  const imported = { ...saved, submissionId: 'outra', photoUrl: null }

  expect(withCurrentPhoto(own)).toEqual(own)
  expect(withCurrentPhoto(imported)).toEqual(imported)
})
