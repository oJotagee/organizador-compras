import { INGREDIENT_CATALOG, TREAT_KEYS } from './ingredient-catalog'
import { toIngredientKey } from './ingredients'
import { meatsOf } from './week'

const CHANGES = new Set(
  (
    'condensado conserva mistura sabor tempero temperado temperada molho biscoito bolo po creme sopa suco nectar ' +
    'refresco polpa doce geleia calda recheado recheada empanado empanada milanesa nugget steak hamburguer ' +
    'espetinho almondega assado assada frito frita palha palito chip smile seco seca salgado defumado codorna ' +
    'fermentado lactea racao granulado kinder surpresa lata pelado sanitaria tonica oxigenada corporal capilar ' +
    'motor soja vegetal amendoim cacau iogurte vitamina bebida sache pate passarinho torrada bisnaguinha hot ' +
    'mel morango laranja ameixa coco'
  ).split(' '),
)

const JOINERS = new Set(['de', 'do', 'da', 'com', 'para', 'ao', 'sabor'])

const CANNED = new Set(
  'milho ervilha palmito azeitona azeitona-verde atum sardinha cogumelo grao-de-bico lentilha'.split(
    ' ',
  ),
)

const WITH_DETAIL = new Set('bife carne-moida linguica vinagre macarrao'.split(' '))

const ANY_FLAVOR = new Set(
  (
    'leite-fermentado bebida-lactea iogurte-grego cereal-matinal barra-cereal cappuccino ' +
    'isotonico polpa acai batata-congelada mistura-bolo sopa seleta ' +
    'petit-suisse coalhada ravioli capeletti cereal-infantil papinha frutas-calda frutas-congeladas espumante ' +
    'sidra licor cobertura maisena rosquinha biscoito-polvilho molho-salada sazon almondega tempero-completo'
  ).split(' '),
)

const EXCLUDED: Record<string, RegExp> = {
  batata: /\b(ruffle|lay|sensac|carinha|congelada|pre)/,
  macarrao: /\b(inst|lamen|lasanha)/,
  feijao: /\b(fradinho|branco|vermelho|rajado|jalo|rosinha|bolinha)\b/,
  fermento: /\b(biologico|fresco|pao)\b/,
  coentro: /\b(grao|graos|po|moido)\b/,
  costela: /\bdefumad/,
  oleo: /\boregano\b/,
  cebola: /\b(granulada|triturada|alho)\b/,
  'frutas-congeladas': /\b(chocolate|trufel)/,
  amendoim: /\b(japon|cobert|confeit|crocante|cebola|chocolate|lemon|pepper)/,
  'carne-moida': /\bpure\b/,
  frango: /\bmoido\b/,
  lasanha: /\b(bolonhesa|presunto|queijo|frango|calabresa|carne|molho)/,
  'pao-frances': /\b25kg\b/,
}

const NAME_OF = new Map(INGREDIENT_CATALOG.map(([key, name]) => [key as string, name]))

const catalogAliases = new Map(
  INGREDIENT_CATALOG.flatMap(([key, name, , aliases]) =>
    [name, ...aliases].map((alias): [string, string] => [toIngredientKey(alias), key]),
  ),
)

const MAX_WORDS = Math.max(...[...catalogAliases.keys()].map((alias) => alias.split(' ').length))

const wordsOf = (name: string) => toIngredientKey(name.replace(/\(.*?\)/g, ' ')).split(' ')

function catalogMatch(words: string[]) {
  for (let size = Math.min(MAX_WORDS, words.length); size > 0; size--) {
    const key = catalogAliases.get(words.slice(0, size).join(' '))

    if (key) return { key, rest: words.slice(size) }
  }

  return null
}

function isPlain(rest: string[], key: string | null) {
  if (key && (TREAT_KEYS.has(key) || ANY_FLAVOR.has(key))) return true

  if (JOINERS.has(rest[0]) && !(key && WITH_DETAIL.has(key))) return false

  const isCanned = key !== null && CANNED.has(key)

  return !rest.some((word) => CHANGES.has(word) && !(isCanned && /^(conserva|lata)$/.test(word)))
}

export function catalogKeyOfProduct(productName: string): string | null {
  const match = catalogMatch(wordsOf(productName))

  if (!match || !isPlain(match.rest, match.key)) return null

  if (EXCLUDED[match.key]?.test(match.rest.join(' '))) return null

  const allowed = meatsOf([NAME_OF.get(match.key) ?? ''])
  const isSameMeat = meatsOf([productName]).every((meat) => allowed.includes(meat))

  if (allowed.length > 0 && !isSameMeat) return null

  return match.key === 'macarrao' && match.rest.includes('penne') ? 'penne' : match.key
}

export function matchesName(productName: string, name: string) {
  const words = wordsOf(productName)
  const wanted = wordsOf(name).filter((word) => word && !JOINERS.has(word))
  const catalog = catalogMatch(words)

  if (!wanted.length || words[0] !== wanted[0]) return false

  if (!wanted.every((word) => words.includes(word))) return false

  if (catalog && words.length - catalog.rest.length > wordsOf(name).length) return false

  const last = Math.max(...wanted.map((word) => words.indexOf(word)))
  const others = words.filter((word) => !wanted.includes(word))

  return !JOINERS.has(words[last + 1]) && !others.some((word) => CHANGES.has(word))
}
