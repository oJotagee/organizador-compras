import { expect, test } from 'bun:test'
import { stockWithout } from '@/lib/undo-purchase'

const grams = (quantity: number | null) => ({ quantity, unit: 'G' as const })

test('desfazer a compra tira só o que ela pôs', () => {
  expect(stockWithout(grams(500), grams(500))).toBe('delete')
  expect(stockWithout(grams(200), grams(500))).toBe('delete')
  expect(stockWithout(grams(800), grams(500))).toEqual({ value: 300, unit: 'G' })
})

test('não mexe no que você editou para outra medida', () => {
  expect(stockWithout({ quantity: 2, unit: 'UN' }, grams(500))).toBe('keep')
  expect(stockWithout({ quantity: null, unit: null }, grams(500))).toBe('keep')
  expect(stockWithout({ quantity: null, unit: null }, { quantity: null, unit: null })).toBe(
    'delete',
  )
})
