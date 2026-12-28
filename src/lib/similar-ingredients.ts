import { convert } from './convert'
import type { Quantity, QuantityUnit } from './quantity'

const FAMILIES = [
  ['cebola', 'cebola-roxa'],
  ['macarrao', 'penne'],
  ['pimentao-vermelho', 'pimentao-verde', 'pimentao-amarelo'],
  ['peixe', 'tilapia', 'panga', 'pescada', 'merluza'],
]

export const isSimilar = (a: string | null, b: string | null) =>
  a !== b && FAMILIES.some((keys) => keys.includes(a ?? '') && keys.includes(b ?? ''))

export const hasAtHome = (key: string | null, owned: (string | null)[]) =>
  key !== null && owned.some((other) => other === key || isSimilar(key, other))

export function convertBetween(
  quantity: Quantity,
  to: QuantityUnit,
  fromKey: string | null,
  toKey: string | null,
): Quantity | null {
  if (fromKey === toKey || quantity.unit === to) return convert(quantity, to, fromKey)

  const grams = convert(quantity, 'G', fromKey)

  return grams && convert(grams, to, toKey)
}
