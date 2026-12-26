import { expect, test } from 'bun:test'

import { formatQuantity, parseQuantity, roundUp, scaleText } from '@/lib/quantity'

test('entende medidas brasileiras', () => {
  expect(parseQuantity('0,5 kg')).toEqual({ value: 500, unit: 'G' })
  expect(parseQuantity('1 1/2 xícara')).toEqual({ value: 360, unit: 'ML' })
  expect(parseQuantity('1 e 1/2 xícara')).toEqual({ value: 360, unit: 'ML' })
  expect(parseQuantity('½ xícara de leite')).toEqual({ value: 120, unit: 'ML' })
  expect(parseQuantity('1½ kg')).toEqual({ value: 1500, unit: 'G' })
  expect(parseQuantity('2 colheres (sopa)')).toEqual({ value: 30, unit: 'ML' })
  expect(parseQuantity('1 colher de chá')).toEqual({ value: 5, unit: 'ML' })
  expect(parseQuantity('3 ovos')).toEqual({ value: 3, unit: 'UN' })
  expect(parseQuantity('200g')).toEqual({ value: 200, unit: 'G' })
  expect(parseQuantity('1.000 g')).toEqual({ value: 1000, unit: 'G' })
  expect(parseQuantity('1.5 kg')).toEqual({ value: 1500, unit: 'G' })
  expect(parseQuantity('2 L')).toEqual({ value: 2000, unit: 'ML' })
})

test('não adivinha o que não dá para medir', () => {
  for (const text of [
    'a gosto',
    '1 pitada',
    '2 dentes de alho',
    '2 a 3 ovos',
    '1/0 kg',
    '0 g',
    '',
  ]) {
    expect(parseQuantity(text)).toBeNull()
  }
})

test('formata em pt-BR', () => {
  expect(formatQuantity({ value: 1500, unit: 'G' })).toBe('1,5 kg')
  expect(formatQuantity({ value: 250, unit: 'ML' })).toBe('250 ml')
  expect(formatQuantity({ value: 3, unit: 'UN' })).toBe('3 un.')
})

test('recalcula o texto da receita', () => {
  expect(scaleText('1 dente', 2)).toBe('2 dentes')
  expect(scaleText('2 xícaras de arroz', 0.5)).toBe('1 xícara de arroz')
  expect(scaleText('1/2 xícara', 3)).toBe('1 1/2 xícara')
  expect(scaleText('1 e 1/2 xícara', 2)).toBe('3 xícaras')
  expect(scaleText('1 colher (sopa)', 2)).toBe('2 colheres (sopa)')
  expect(scaleText('200g', 1.5)).toBe('300g')
  expect(scaleText('2 a 3 dentes', 2)).toBe('4 a 6 dentes')
  expect(scaleText('sal a gosto', 2)).toBe('sal a gosto')
  expect(scaleText('1/0 xícara', 2)).toBe('1/0 xícara')
})

test('entende dúzia, meia e medidas somadas', () => {
  expect(parseQuantity('1 dúzia')).toEqual({ value: 12, unit: 'UN' })
  expect(parseQuantity('meia dúzia')).toEqual({ value: 6, unit: 'UN' })
  expect(parseQuantity('1 cartela')).toBeNull()
  expect(parseQuantity('1 xícara e meia')).toEqual({ value: 360, unit: 'ML' })
  expect(parseQuantity('1 xícara (chá) e meia')).toEqual({ value: 360, unit: 'ML' })
  expect(parseQuantity('1 e meia xícara')).toEqual({ value: 360, unit: 'ML' })
  expect(parseQuantity('1 litro e meio')).toEqual({ value: 1500, unit: 'ML' })
  expect(parseQuantity('1 kg e 200 g')).toBeNull()
  expect(parseQuantity('1 colher (sopa) + 1 colher (chá)')).toBeNull()

  expect(scaleText('1 xícara e meia', 2)).toBe('3 xícaras')
  expect(scaleText('meia xícara', 2)).toBe('1 xícara')
  expect(scaleText('1 kg e 200 g', 2)).toBe('2 kg e 400 g')
  expect(scaleText('1 colher (sopa) + 1 colher (chá)', 2)).toBe(
    '2 colheres (sopa) + 2 colheres (chá)',
  )
})

test('arredonda para cima o que vai para a Lista', () => {
  const text = (value: number, unit: 'UN' | 'G' | 'ML') => formatQuantity(roundUp({ value, unit }))

  expect(text(266.667, 'G')).toBe('270 g')
  expect(text(6.667, 'UN')).toBe('7 un.')
  expect(text(0.5, 'UN')).toBe('1 un.')
  expect(text(2.5, 'ML')).toBe('3 ml')
  expect(text(175, 'G')).toBe('175 g')
  expect(text(7, 'UN')).toBe('7 un.')
})
