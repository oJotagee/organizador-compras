import { expect, test } from 'bun:test'
import { CATALOG, toCandidate } from '@/lib/catalog'
import { createIngredientBook } from '@/lib/ingredients'
import { DEFAULT_PREFERENCES, type Preferences, toPreferences } from '@/lib/preferences'
import { type Candidate, meatsOf, missingAppliances, planWeek, weekFrom } from '@/lib/week'

const book = createIngredientBook([])
const days = weekFrom('2026-12-28')
const base = toPreferences({ ...DEFAULT_PREFERENCES, appliances: [] })

const recipe = (ref: string, change: Partial<Candidate> = {}): Candidate => ({
  ref,
  title: ref,
  source: 'LIBRARY',
  meals: ['LUNCH', 'DINNER'],
  lunchbox: true,
  minutes: 30,
  protein: 20,
  cuisine: null,
  ingredients: ['Arroz'],
  steps: ['Cozinhe.'],
  ...change,
})

type Options = Partial<Parameters<typeof planWeek>[0]> & { change?: Partial<Preferences> }

const plan = (candidates: Candidate[], { change, ...options }: Options = {}) =>
  planWeek({
    days,
    kept: [],
    previous: [],
    expiringKeys: [],
    seed: 'a',
    ...options,
    candidates,
    preferences: { ...base, ...change },
    book,
  })

const many = (change: Partial<Candidate> = {}) =>
  Array.from({ length: 14 }, (_, index) => recipe(`r${index}`, change))

test('a semana começa no dia dado e tem 7 dias', () => {
  expect(days).toHaveLength(7)
  expect(days[0]).toBe('2026-12-28')
  expect(days[6]).toBe('2027-01-03')
})

test('almoço de segunda a sexta só recebe marmita', () => {
  const { slots, missing } = plan(many({ lunchbox: false }), { change: { meals: ['LUNCH'] } })

  expect(slots.map(({ date }) => date)).toEqual(['2027-01-02', '2027-01-03'])
  expect(missing).toHaveLength(5)
})

test('as marmitas são guardadas para o almoço da semana', () => {
  const candidates = [...many().slice(0, 5), ...many({ lunchbox: false }).slice(5)]

  expect(plan(candidates).missing).toEqual([])
})

test('só preenche os dias e refeições escolhidos', () => {
  const { slots } = plan(many(), { change: { weekdays: [1, 3], meals: ['DINNER'] } })

  expect(slots.map(({ date, meal }) => `${date} ${meal}`)).toEqual([
    '2026-12-28 DINNER',
    '2026-12-30 DINNER',
  ])
})

test('alergia, o que evitar e aparelho ausente excluem a receita', () => {
  const excluded = (candidate: Candidate, change: Partial<Preferences>) =>
    plan([candidate], { change }).slots.length === 0

  expect(excluded(recipe('x', { ingredients: ['Muçarela'] }), { allergies: ['MILK'] })).toBe(true)
  expect(excluded(recipe('x', { ingredients: ['Pó secreto'] }), { allergies: ['MILK'] })).toBe(true)
  expect(excluded(recipe('Bolo de queijo'), { allergies: ['MILK'] })).toBe(true)
  expect(excluded(recipe('x', { ingredients: ['Coentro'] }), { avoid: ['coentro'] })).toBe(true)
  expect(excluded(recipe('x', { steps: ['Asse no forno.'] }), {})).toBe(true)
  expect(excluded(recipe('x', { steps: ['Asse no forno.'] }), { appliances: ['FORNO'] })).toBe(
    false,
  )
})

test('besteira só entra em receita sua', () => {
  const treat = { ingredients: ['Nutella'] }

  expect(plan([recipe('x', { ...treat, source: 'CATALOG' })]).slots).toEqual([])
  expect(plan([recipe('x', treat)]).slots.length).toBeGreaterThan(0)
})

test('respeita o limite de cada carne, contando o que ficou fixado', () => {
  const beef = many({ ingredients: ['Carne moída'] })
  const change = { meats: { BOI: 2, FRANGO: 0, PORCO: 0, PEIXE: 0 } }

  expect(new Set(plan(beef, { change }).slots.map(({ ref }) => ref)).size).toBe(2)

  const kept = [{ date: days[0], meal: 'DINNER' as const, ref: 'r0' }]

  expect(new Set([...kept, ...plan(beef, { change, kept }).slots].map(({ ref }) => ref)).size).toBe(
    2,
  )
  expect(plan(many({ ingredients: ['Frango'] }), { change }).slots).toEqual([])
})

test('não repete em dias seguidos nem mais de 2 vezes', () => {
  const { slots } = plan([recipe('única')], { change: { meals: ['DINNER'] } })
  const dates = slots.map(({ date }) => date)

  expect(dates).toEqual(['2026-12-28', '2026-12-30'])
})

test('prefere as salvas, depois o que está para vencer', () => {
  const only = { change: { weekdays: [1], meals: ['DINNER' as const] } }
  const first = (candidates: Candidate[], options: Options = {}) =>
    plan(candidates, { ...only, ...options }).slots[0].ref

  expect(first([recipe('app', { source: 'CATALOG' }), recipe('minha')])).toBe('minha')
  expect(
    first([recipe('a'), recipe('b', { ingredients: ['Tomate'] }), recipe('c')], {
      expiringKeys: ['tomate'],
    }),
  ).toBe('b')
  expect(first([recipe('a'), recipe('b')], { previous: ['a'] })).toBe('b')
  expect(first([recipe('a'), recipe('b')], { previous: ['b'] })).toBe('a')
})

test('refeição mantida não muda e não volta como nova', () => {
  const kept = [{ date: days[1], meal: 'LUNCH' as const, ref: 'r3' }]
  const { slots, missing } = plan(many(), { kept })

  expect(slots.some(({ date, meal }) => date === days[1] && meal === 'LUNCH')).toBe(false)
  expect(slots).toHaveLength(13)
  expect(missing).toEqual([])
})

test('mesma entrada, mesmo resultado; outra semente varia', () => {
  expect(plan(many())).toEqual(plan(many()))
  expect(plan(many(), { seed: 'b' })).not.toEqual(plan(many()))
})

test('reconhece aparelhos, com alternativa', () => {
  expect(missingAppliances(['Bata no liquidificador.'], [])).toEqual(['LIQUIDIFICADOR'])
  expect(missingAppliances(['20 minutos na pressão ou 1 hora na panela comum.'], [])).toEqual([])
  expect(missingAppliances(['Asse no forno ou na air fryer.'], ['AIR_FRYER'])).toEqual([])
  expect(missingAppliances(['Asse no forno ou na air fryer.'], [])).toHaveLength(2)
  expect(missingAppliances(['Cozinhe sem pressão por 15 minutos.'], [])).toEqual([])
})

test('reconhece as carnes', () => {
  expect(meatsOf(['Sobrecoxa de frango', 'Arroz'])).toEqual(['FRANGO'])
  expect(meatsOf(['Feijão', 'Bacon', 'Carne-seca'])).toEqual(['BOI', 'PORCO'])
  expect(meatsOf(['Carne de porco'])).toEqual(['PORCO'])
  expect(meatsOf(['Paleta suína'])).toEqual(['PORCO'])
  expect(meatsOf(['Mocotó'])).toEqual(['BOI'])
  expect(meatsOf(['Atum'])).toEqual(['PEIXE'])
  expect(meatsOf(['Carne de soja', 'Ovos'])).toEqual([])
})

test('só com as receitas do app a semana padrão fica completa', () => {
  const preferences = toPreferences(DEFAULT_PREFERENCES)
  const candidates = CATALOG.map(toCandidate)

  for (const seed of ['a', 'b', 'c', 'd', 'e']) {
    const { slots, missing } = plan(candidates, {
      seed,
      change: { ...preferences, meals: ['BREAKFAST', 'LUNCH', 'DINNER'] },
    })

    expect(missing).toEqual([])
    expect(slots).toHaveLength(21)
  }
})

test('o jantar vira a marmita do dia seguinte, de domingo a quinta', () => {
  const { slots } = plan(many())
  const refOf = (index: number, meal: 'LUNCH' | 'DINNER') =>
    slots.find((slot) => slot.date === days[index] && slot.meal === meal)?.ref

  for (const index of [0, 1, 2, 3]) expect(refOf(index + 1, 'LUNCH')).toBe(refOf(index, 'DINNER'))

  expect(refOf(5, 'LUNCH')).not.toBe(refOf(4, 'DINNER'))
  expect(new Set(slots.map(({ ref }) => ref)).size).toBe(10)
})

test('a marmita aproveita o jantar que você fixou', () => {
  const kept = [{ date: days[0], meal: 'DINNER' as const, ref: 'r7' }]
  const { slots } = plan(many(), { kept })

  expect(slots.find(({ date, meal }) => date === days[1] && meal === 'LUNCH')?.ref).toBe('r7')
})

test('receita de mais de 45 minutos não entra sozinha', () => {
  expect(plan(many({ minutes: 46 })).slots).toEqual([])
  expect(plan(many({ minutes: null })).missing).toEqual([])
})

test('troca pratos até caber no orçamento e para na mais barata que achar', () => {
  const priceOf = (ref: string) => (Number(ref.slice(1)) < 7 ? 5000 : 500)
  const costOf = (refs: string[]) => refs.reduce((sum, ref) => sum + priceOf(ref), 0)
  const refs = (limit: number) =>
    plan(many(), { budget: { limit, costOf } }).slots.map(({ ref }) => ref)

  expect(costOf(plan(many()).slots.map(({ ref }) => ref))).toBeGreaterThan(20_000)
  expect(costOf(refs(20_000))).toBeLessThanOrEqual(20_000)
  expect(costOf(refs(0))).toBeLessThan(20_000)
  expect(plan(many(), { budget: { limit: 0, costOf } }).missing).toEqual([])
})

test('de segunda a sexta entram os pratos rápidos e proteicos de frango e peixe', () => {
  const quick = { minutes: 25, protein: 40, source: 'CATALOG' } as const
  const chicken = ['f1', 'f2', 'f3', 'f4'].map((ref) =>
    recipe(ref, { ...quick, ingredients: ['Peito de frango', 'Arroz'] }),
  )
  const fish = ['p1', 'p2'].map((ref) =>
    recipe(ref, { ...quick, ingredients: ['Tilápia', 'Arroz'] }),
  )
  const pork = ['l1', 'l2'].map((ref) =>
    recipe(ref, { ...quick, ingredients: ['Linguiça', 'Arroz'] }),
  )
  const { slots, missing } = plan([...many(), ...chicken, ...fish, ...pork], {
    change: { meats: { BOI: 4, FRANGO: 5, PORCO: 2, PEIXE: 2 } },
  })

  const refs = new Set(
    slots
      .filter(({ date }) => [1, 2, 3, 4, 5].includes(new Date(date).getUTCDay()))
      .map(({ ref }) => ref),
  )

  expect(missing).toEqual([])
  expect([...refs].filter((ref) => ref.startsWith('r'))).toEqual([])
  expect([...refs].filter((ref) => ref.startsWith('l')).length).toBeLessThanOrEqual(1)
})

test('sopa e creme nunca entram sozinhos na semana', () => {
  const soups = ['Sopa de legumes', 'Creme de abóbora', 'Canja', 'Caldo verde'].map((title) =>
    recipe(title, { title }),
  )

  expect(plan(soups).slots).toEqual([])
  expect(plan([recipe('a', { title: 'Arroz cremoso de frango' })]).slots).not.toEqual([])
})

test('de segunda a sexta o arroz aparece mais que o macarrão', () => {
  const dish = (ref: string, side: string) =>
    recipe(ref, { protein: 40, source: 'CATALOG', ingredients: ['Peito de frango', side] })

  const pasta = Array.from({ length: 8 }, (_, index) => dish(`m${index}`, 'Macarrão'))
  const rice = Array.from({ length: 8 }, (_, index) => dish(`a${index}`, 'Arroz'))
  const { slots } = plan([...pasta, ...rice], {
    change: { weekdays: [1, 2, 3, 4, 5], meats: { BOI: 7, FRANGO: 14, PORCO: 7, PEIXE: 7 } },
  })

  const refs = new Set(slots.map(({ ref }) => ref))

  expect([...refs].filter((ref) => ref.startsWith('m')).length).toBeLessThanOrEqual(2)
  expect(slots).toHaveLength(10)
})

test('prefere o prato que já dá para fazer com o que tem em casa', () => {
  const home = ['c1', 'c2', 'c3', 'c4']
  const costOf = (refs: string[]) => new Set(refs.filter((ref) => !home.includes(ref))).size * 1000

  const dishes = [...many(), ...home.map((ref) => recipe(ref, { source: 'CATALOG' }))]
  const { slots } = plan(dishes, {
    change: { meals: ['DINNER'] },
    budget: { limit: Number.POSITIVE_INFINITY, costOf },
  })

  expect(new Set(slots.map(({ ref }) => ref)).intersection(new Set(home)).size).toBe(4)
})
