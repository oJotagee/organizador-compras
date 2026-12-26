import { expect, test } from 'bun:test'
import type { AiClient, AiRequest } from '@/lib/ai/client'
import { fillWeek } from '@/lib/fill-week'
import { createIngredientBook } from '@/lib/ingredients'
import { DEFAULT_PREFERENCES, toPreferences } from '@/lib/preferences'
import { weekFrom } from '@/lib/week'

const recipe = (title: string, ingredient: string, change: object = {}) => ({
  title,
  photo_query: 'dish',
  servings: 2,
  minutes: 30,
  calories: null,
  protein: null,
  carbs: null,
  fat: null,
  lunchbox: true,
  meals: ['LUNCH'],
  ingredients: [{ name: ingredient, quantity: '200 g' }],
  steps: ['Cozinhe bem.'],
  ...change,
})

function run(...replies: (object[] | Error)[]) {
  const requests: AiRequest[] = []

  const client: AiClient = async (request) => {
    requests.push(request)

    const reply = replies[requests.length - 1]

    if (reply instanceof Error) throw reply

    return JSON.stringify({ recipes: reply })
  }

  const result = fillWeek({
    days: weekFrom('2026-12-28'),
    kept: [],
    previous: [],
    expiringKeys: [],
    seed: 'a',
    candidates: [],
    preferences: toPreferences({
      ...DEFAULT_PREFERENCES,
      allergies: ['MILK'],
      weekdays: [1],
      meals: ['LUNCH'],
    }),
    book: createIngredientBook([]),
    pantry: ['Arroz'],
    client,
  })

  return { result, requests }
}

test('descarta a receita com alergênico, tenta de novo e usa a segura', async () => {
  const { result, requests } = run([recipe('Torta', 'Queijo')], [recipe('Arroz', 'Arroz')])
  const { slots, missing, created } = await result

  expect(requests).toHaveLength(2)
  expect(slots).toHaveLength(1)
  expect(missing).toEqual([])
  expect(created.map(({ input }) => input.title)).toEqual(['Arroz'])
})

test('só respostas inseguras: nada é criado e o espaço fica vazio', async () => {
  const unsafe = [recipe('Torta', 'Queijo')]
  const cited = [recipe('Arroz', 'Arroz', { steps: ['Finalize com manteiga.'] })]
  const { slots, missing, created } = await run(unsafe, cited).result

  expect(slots).toEqual([])
  expect(missing).toHaveLength(1)
  expect(created).toEqual([])
})

test('almoço da semana recusa receita que não é marmita', async () => {
  const fresh = [recipe('Arroz', 'Arroz', { lunchbox: false })]

  expect((await run(fresh, fresh).result).slots).toEqual([])
})

test('IA fora do ar não derruba a semana', async () => {
  const { result, requests } = run(new Error('fora do ar'))

  expect(await result).toMatchObject({ slots: [], created: [] })
  expect(requests).toHaveLength(1)
})

test('o pedido leva as restrições e nenhum dado de conta', async () => {
  const { result, requests } = run([recipe('Arroz', 'Arroz')])

  await result

  expect(requests[0].text).toContain('"alergias":["Leite"]')
  expect(requests[0].text).toContain('Almoço em marmita')
  expect(requests[0].text).not.toContain('@')
})

test('recusa receita da IA demorada ou com ingredientes demais', async () => {
  const slow = [recipe('Arroz', 'Arroz', { minutes: 60 })]
  const long = [
    recipe('Arroz', 'Arroz', {
      ingredients: Array.from({ length: 9 }, () => ({ name: 'Arroz', quantity: '10 g' })),
    }),
  ]

  expect((await run(slow, long).result).created).toEqual([])
})
