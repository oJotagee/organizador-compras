import { parseNumber } from './quantity'

const MAX_CENTS = 100_000_000

export function parseMoney(text: string): number | null {
  const clean = text.replace(/^\s*R\$/i, '').trim()

  if (!/^\d+([.,]\d+)*$/.test(clean)) return null

  const cents = Math.round(parseNumber(clean) * 100)

  return cents > 0 && cents <= MAX_CENTS ? cents : null
}

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export const formatMoney = (cents: number) => reais.format(cents / 100).replace(/\s/g, ' ')
