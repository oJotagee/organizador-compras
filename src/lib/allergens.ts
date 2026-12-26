import { type IngredientBook, toIngredientKey } from './ingredients'
import { normalizeText } from './text'

export const ALLERGENS = [
  { value: 'MILK', label: 'Leite' },
  { value: 'GLUTEN', label: 'Glúten' },
  { value: 'EGG', label: 'Ovo' },
  { value: 'PEANUT', label: 'Amendoim' },
  { value: 'NUTS', label: 'Castanhas e nozes' },
  { value: 'SOY', label: 'Soja' },
  { value: 'FISH', label: 'Peixe' },
  { value: 'SHELLFISH', label: 'Camarão e frutos do mar' },
] as const

export type Allergen = (typeof ALLERGENS)[number]['value']

export const ALLERGEN_VALUES = ALLERGENS.map(({ value }) => value) as [Allergen, ...Allergen[]]

export type Rules = { allergies: Allergen[]; lactoseFree?: boolean; avoid: string[] }

const SAFE =
  /\b(leite (de|vegetal( de)?) (coco|amendoas?|castanhas?|aveia|arroz|soja)|leite vegetal|(couve|feijao) manteiga|manteiga de (cacau|amendoim)|noz(es)? moscadas?|oleo de coco|farinha de (arroz|mandioca|milho|tapioca|grao de bico|coco|amendoas?|castanhas?)|(macarrao|massa) de arroz|creme de (arroz|milho|cebola))\b/g

const WORDS: Record<Allergen, RegExp> = {
  MILK: /\b(leites?|lactose|lacte[oa]s?|queijos?|mussarela|mucarela|muzarela|mozarela|mozzarella|parmesao|provolone|gorgonzola|cheddar|brie|gouda|catupiry|requeijao|ricota|cottage|coalho|cream cheese|manteiga|margarina|ghee|iogurtes?|coalhada|creme de leite|nata|chantilly|doce de leite|brigadeiro|bechamel|molho branco|whey|soro de leite|chocolates?|sorvetes?)\b/,
  GLUTEN:
    /\b(gluten|trigo|farinha|farinha de rosca|macarrao|espaguete|penne|lasanha|nhoque|talharim|massas? folhadas?|massas? de (pastel|pizza|lasanha|torta)|pao|paes|torradas?|bolachas?|biscoitos?|bolos?|cuscuz marroquino|aveia|cevada|malte|centeio|semolina|cerveja|shoyu|molho de soja|empanad[oa]s?|granola|seitan)\b/,
  EGG: /\b(ovos?|gemas?|claras|maionese|merengue|suspiro|omelete)\b/,
  PEANUT: /\b(amendoim|amendoins|pacoca|manteiga de amendoim)\b/,
  NUTS: /\b(amendoas?|noz|nozes|castanhas?|avelas?|pistaches?|macadamias?|pecan|nutella|pinoli|praline)\b/,
  SOY: /\b(sojas?|shoyu|tofu|misso|edamame|tempeh|lecitina|oleo)\b/,
  FISH: /\b(peixes?|salmao|atum|tilapia|bacalhau|sardinhas?|anchovas?|aliche|merluza|pescada|panga|linguado|truta|cacao|molho ingles|molho de peixe)\b/,
  SHELLFISH:
    /\b(camarao|camaroes|lagostas?|lagostins?|siris?|caranguejos?|lulas?|polvos?|mariscos?|mexilhao|mexilhoes|ostras?|vieiras?|frutos do mar|kani)\b/,
}

const LACTOSE_FREE = /\b(zero|sem|s|0 ?%?|livre de) lactose\b/g

const VEGETABLE_MILK: [RegExp, Allergen][] = [
  [/(leite|farinha)( vegetal)? de (amendoa|castanha)/, 'NUTS'],
  [/leite( vegetal)? de aveia/, 'GLUTEN'],
  [/leite( vegetal)? de soja/, 'SOY'],
  [/manteiga de amendoim/, 'PEANUT'],
]

const clean = (text: string) => normalizeText(text).replace(/[-/]/g, ' ').replace(/\s+/g, ' ')

export function allergensInText(text: string): Allergen[] {
  const words = clean(text)
  const risky = words.replace(SAFE, ' ')

  return ALLERGEN_VALUES.filter(
    (allergen) =>
      WORDS[allergen].test(risky) ||
      VEGETABLE_MILK.some(([pattern, value]) => value === allergen && pattern.test(words)),
  )
}

const isLactoseFree = (text: string) => clean(text).search(LACTOSE_FREE) >= 0

const onlyLactose = ({ allergies, lactoseFree }: Rules) =>
  lactoseFree === true && !allergies.includes('MILK')

export function blockedAllergens(name: string, found: Allergen[], rules: Rules): Allergen[] {
  const isIntolerant = onlyLactose(rules) && !isLactoseFree(name)
  const watched: Allergen[] = isIntolerant ? [...rules.allergies, 'MILK'] : rules.allergies

  return watched.filter((allergen) => found.includes(allergen))
}

const labelOf = (allergen: Allergen, rules: Rules) =>
  allergen === 'MILK' && onlyLactose(rules)
    ? 'lactose'
    : (ALLERGENS.find(({ value }) => value === allergen)?.label.toLowerCase() ?? '')

function withoutLactoseFree(text: string, names: string[]) {
  const dairy = names
    .filter(isLactoseFree)
    .map((name) => clean(name).replace(LACTOSE_FREE, ' ').trim())
    .filter(Boolean)

  return dairy.reduce(
    (rest, name) => rest.replaceAll(name, ' '),
    clean(text).replace(LACTOSE_FREE, ' '),
  )
}

const spaced = (text: string) => ` ${toIngredientKey(text)} `

export const mentions = (text: string, term: string) =>
  term.trim() !== '' && spaced(text).includes(spaced(term))

export function findBlocks(
  { names, texts }: { names: string[]; texts: string[] },
  rules: Rules,
  book: IngredientBook,
): string[] {
  const { allergies, avoid } = rules
  const isRestricted = allergies.length > 0 || rules.lactoseFree === true
  const reasons = new Set<string>()

  for (const name of names) {
    const ingredient = book.find(name)
    const found = [...(ingredient?.contains ?? []), ...allergensInText(name)]
    const hits = blockedAllergens(name, found, rules)

    for (const allergen of hits) reasons.add(`${name} contém ${labelOf(allergen, rules)}`)

    if (isRestricted && !hits.length) {
      if (!ingredient) reasons.add(`${name} não foi reconhecido`)
      else if (!ingredient.isChecked) reasons.add(`${name} está sem a informação do que contém`)
    }

    if (avoid.some((term) => mentions(name, term) || mentions(ingredient?.name ?? '', term))) {
      reasons.add(`${name} está na sua lista do que evitar`)
    }
  }

  if (!reasons.size) {
    const text = texts.join(' . ')
    const checked = onlyLactose(rules) ? withoutLactoseFree(text, names) : text

    for (const allergen of blockedAllergens('', allergensInText(checked), rules)) {
      reasons.add(`O preparo cita ${labelOf(allergen, rules)}`)
    }

    for (const term of avoid) {
      if (mentions(text, term)) reasons.add(`O preparo cita ${term}`)
    }
  }

  return [...reasons]
}
