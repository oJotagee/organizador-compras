const AMOUNT = String.raw`(?:\d+\s+e\s+mei[ao](?!\p{L})|mei[ao](?=\s)|\d+\s+(?:e\s+)?\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔]?|[½¼¾⅓⅔])`

const MEASURE =
  'kg|quilos?|g|gramas?|ml|l|litros?|x[ií]caras?|colher(?:es)?|d[uú]zias?|dentes?|folhas?|ramos?|fatias?|pitadas?|' +
  'punhados?|fios?|latas?|pacotes?|potes?|caixas?|caixinhas?|ma[cç]os?|copos?|talos?|cabe[cç]as?|unidades?|peda[cç]os?|sach[eê]s?'

const KIND = String.raw`(?:\s*\([^)]*\)|\s+(?:de\s+)?(?:sopa|ch[aá]|sobremesa|caf[eé])(?![\p{L}]))?`

const PATTERN = new RegExp(
  `^(${AMOUNT}(?:\\s*(?:-|–|a|ou)\\s*${AMOUNT})?(?:\\s*(?:${MEASURE})(?![\\p{L}])${KIND}(?:\\s+e\\s+mei[ao](?![\\p{L}]))?)?)\\s*(?:de\\s+)?(.+)$`,
  'iu',
)

export function splitIngredient(text: string) {
  const match = text.trim().match(PATTERN)

  if (!match) return { quantity: '', name: text.trim() }

  return { quantity: match[1].trim(), name: match[2].trim() }
}
