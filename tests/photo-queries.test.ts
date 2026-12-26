import { expect, test } from 'bun:test'
import { photoQueries } from '@/lib/ai/photo-queries'

test('devolve uma busca por receita e recusa resposta com tamanho errado', async () => {
  const answer = async () => JSON.stringify({ queries: ['chicken soup bowl'] })

  expect(await photoQueries(['Canja'], answer)).toEqual(['chicken soup bowl'])
  expect(photoQueries(['Canja', 'Bife'], answer)).rejects.toThrow()
})
