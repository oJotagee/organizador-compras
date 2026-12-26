import { expect, test } from 'bun:test'
import { hasWeightRange, parsePackage } from '@/lib/package-size'

test('lê o tamanho da embalagem no nome', () => {
  expect(parsePackage('Arroz Tipo 1 Select 5Kg')).toEqual({ value: 5000, unit: 'G' })
  expect(parsePackage('Leite Integral 1L')).toEqual({ value: 1000, unit: 'ML' })
  expect(parsePackage('Ovos Brancos 20 Unidades')).toEqual({ value: 20, unit: 'UN' })
  expect(parsePackage('Refrigerante 6x350ml')).toEqual({ value: 2100, unit: 'ML' })
  expect(parsePackage('Jardineira De Marchi 1,02kg')).toEqual({ value: 1020, unit: 'G' })
  expect(parsePackage('Tomate Salada 500g (aprox. 2 Unidades)')).toEqual({ value: 500, unit: 'G' })
  expect(parsePackage('Leite Fermentado 680g (8 Unidades)')).toEqual({ value: 680, unit: 'G' })
  expect(parsePackage('Ovos em Caixa com 30 Dúzias (360 Unidades)')).toEqual({
    value: 360,
    unit: 'UN',
  })
  expect(parsePackage('Contra Filé Bovino Kg')).toEqual({ value: 1000, unit: 'G' })
})

test('não chuta quando o tamanho é incerto', () => {
  expect(parsePackage('Patinho Combo de 1,5kg a 2,2kg')).toBeNull()
  expect(parsePackage('Refrigerante Lata 350ml com 12 Unidades')).toBeNull()
  expect(parsePackage('Vela N5 Prata')).toBeNull()
  expect(hasWeightRange('Filé de Peito de Frango Combo de 0,6kg a 1,7kg')).toBe(true)
  expect(hasWeightRange('Bife de Patinho Swift 1kg')).toBe(false)
})
