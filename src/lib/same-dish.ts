import { toIngredientKey } from './ingredients'
import { normalizeText } from './text'

const MEATS =
  /\b(peito|file|sobrecoxas?|coxas?|frango|galinha|peru|carnes?|moida|bovina|bifes?|boi|patinho|acem|alcatra|porco|suin[oa]|lombo|peixe|tilapia|salmao|atum|camarao|linguica|calabresa|bacon)\b/g

const COMMON = new Set(
  (
    'a o as os e de do da dos das com sem ao na no em arroz feijao salada caseiro caseira simples ' +
    'cremoso rapido facil leve completo tradicional grelhado assado frito cozido refogado ensopado ' +
    'desfiado acebolado'
  ).split(' '),
)

const wordsOf = (title: string) =>
  toIngredientKey(normalizeText(title).replace(/\be?strog[oa]noff?e?\b/g, 'estrogonofe'))
    .split(' ')
    .map((word) => word.replace(/a$/, 'o'))

const COMMON_KEYS = new Set([...COMMON].flatMap(wordsOf))

const keyOf = (words: string[]) => [...new Set(words)].toSorted().join(' ')

export function isSameDish(title: string, other: string) {
  const [first, second] = [title, other].map((text) => {
    const plain = normalizeText(text)

    return {
      dish: keyOf(
        wordsOf(plain.replace(MEATS, ' ')).filter((word) => word && !COMMON_KEYS.has(word)),
      ),
      full: keyOf(wordsOf(plain)),
    }
  })

  return first.dish ? first.dish === second.dish : first.full === second.full
}
