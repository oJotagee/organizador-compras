import { normalizeText } from './text'

export type QuantityUnit = 'G' | 'ML' | 'UN'

export type Quantity = { value: number; unit: QuantityUnit }

const GLYPHS: Record<string, string> = {
  '½': '1/2',
  '¼': '1/4',
  '¾': '3/4',
  '⅓': '1/3',
  '⅔': '2/3',
}

const NUMBER = String.raw`\d+\s+(?:e\s+)?\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)*`

const LEADING = new RegExp(`^(${NUMBER})(?:(\\s*(?:-|–|a|ou)\\s*)(${NUMBER}))?(?!\\d)`, 'i')

const MEASURES: [RegExp, QuantityUnit, number][] = [
  [/^(kg|kgs|quilos?|kilos?)\b/, 'G', 1000],
  [/^(g|gr|grs|gramas?)\b/, 'G', 1],
  [/^(ml|mls|mililitros?)\b/, 'ML', 1],
  [/^(l|lt|litros?)\b/, 'ML', 1000],
  [/^xicaras?\b(?!\s*\(?(de\s+)?cafe)/, 'ML', 240],
  [/^colher(es)?\s*(\(\s*|de\s+)?sopa\b/, 'ML', 15],
  [/^colher(es)?\s*(\(\s*|de\s+)?cha\b/, 'ML', 5],
  [/^(duzias?|dz)\b/, 'UN', 12],
]

const LOOSE =
  /^(xicara|colher|dente|folha|ramo|fatia|pitada|punhado|fio|lata|pacote|pote|caixa|maco|copo|talo|cabeca|garrafa|sache|gota|concha|pedaco|cubo|tablete|bandeja|cartela|vidro|saco|rodela|litrao|lb|oz|libra|cm)/

const PLURALS: [string, string][] = [
  ['colher', 'colheres'],
  ['limão', 'limões'],
  ['pimentão', 'pimentões'],
  ['pão', 'pães'],
  ...(
    'xícara dúzia dente folha ramo fatia pitada punhado fio lata pacote pote caixa maço copo talo cabeça ' +
    'garrafa unidade ovo cebola tomate cenoura batata banana pedaço cubo tablete rodela concha gota litro grama quilo'
  )
    .split(' ')
    .map((word): [string, string] => [word, `${word}s`]),
]

const HALF_AFTER =
  /^(\d+)(\s+\p{L}+(?:\s*\([^)]*\)|\s+(?:de\s+)?(?:sopa|ch[aá]))?)?\s+e\s+mei[ao](?!\p{L})/iu

const expandFractions = (text: string) =>
  text
    .replace(
      /(\d)?([½¼¾⅓⅔])/g,
      (_, digit = '', glyph) => `${digit ? `${digit} ` : ''}${GLYPHS[glyph]}`,
    )
    .replace(HALF_AFTER, '$1 1/2$2')
    .replace(/^mei[ao]\s+/i, '1/2 ')

const SUM = /((?<!\d)\s*\+\s*|(?<=[\p{L})])\s+e\s+)(?=\d)/u

export function parseNumber(text: string): number {
  const [whole, fraction] =
    text.includes('/') && /\s/.test(text) ? text.split(/\s+(?:e\s+)?/) : ['0', text]

  if (fraction.includes('/')) {
    const [top, bottom] = fraction.split('/').map(Number)

    return Number(whole) + top / bottom
  }

  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(text)) {
    return Number(text.replaceAll('.', '').replace(',', '.'))
  }

  return Number(text.replace(',', '.'))
}

export function parseQuantity(
  text: string,
  defaultUnit: QuantityUnit | null = null,
): Quantity | null {
  const clean = normalizeText(expandFractions(text.trim()))

  if (SUM.test(clean)) return null

  const match = clean.match(LEADING)

  if (!match || match[3]) return null

  const amount = parseNumber(match[1])

  if (!Number.isFinite(amount) || amount <= 0) return null

  const rest = clean.slice(match[0].length).trim()

  for (const [pattern, unit, factor] of MEASURES) {
    if (pattern.test(rest)) return { value: round(amount * factor), unit }
  }

  if (LOOSE.test(rest)) return null

  return { value: round(amount), unit: (!rest && defaultUnit) || 'UN' }
}

const round = (value: number) => Math.round(value * 1000) / 1000

const decimal = (value: number) =>
  value.toLocaleString('pt-BR', { maximumFractionDigits: 2, useGrouping: false })

export function roundUp({ value, unit }: Quantity): Quantity {
  const step = unit !== 'UN' && value >= 100 && !Number.isInteger(value) ? 10 : 1

  return { value: Math.max(1, Math.ceil(value / step - 0.001)) * step, unit }
}

export function formatQuantity({ value, unit }: Quantity) {
  if (unit === 'UN') return `${decimal(value)} un.`

  if (value >= 1000) return `${decimal(value / 1000)} ${unit === 'G' ? 'kg' : 'L'}`

  return `${decimal(value)} ${unit === 'G' ? 'g' : 'ml'}`
}

const FRACTIONS: [number, string][] = [
  [1 / 4, '1/4'],
  [1 / 3, '1/3'],
  [1 / 2, '1/2'],
  [2 / 3, '2/3'],
  [3 / 4, '3/4'],
]

function formatAmount(value: number) {
  const whole = Math.floor(value + 0.01)

  const fraction = FRACTIONS.find(([size]) => Math.abs(value - whole - size) < 0.01)

  if (fraction && value < 20) return whole ? `${whole} ${fraction[1]}` : fraction[1]

  return decimal(value)
}

export function scaleText(originalText: string, factor: number): string {
  const text = expandFractions(originalText.trim())

  const terms = text.split(SUM)

  if (terms.length > 1) {
    return terms.map((term, index) => (index % 2 ? term : scaleText(term, factor))).join('')
  }

  const match = text.match(LEADING)

  if (!match || factor === 1) return originalText

  const first = parseNumber(match[1]) * factor

  if (!Number.isFinite(first)) return originalText

  const second = match[3] ? parseNumber(match[3]) * factor : null

  const last = second ?? first

  const amount =
    second === null
      ? formatAmount(first)
      : `${formatAmount(first)}${match[2]}${formatAmount(second)}`

  const rest = text
    .slice(match[0].length)
    .replace(/^(\s*)(\p{L}+)/u, (_, space: string, word: string) => {
      const pair = PLURALS.find((forms) => forms.includes(word.toLowerCase()))

      return `${space}${pair ? pair[last >= 2 ? 1 : 0] : word}`
    })

  return `${amount}${rest}`
}
