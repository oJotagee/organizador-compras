const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

function fromCodePoint(code: number, fallback: string) {
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : fallback
}

export function decodeEntities(text: string) {
  return text.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    if (/^#x/i.test(entity)) return fromCodePoint(Number.parseInt(entity.slice(2), 16), match)

    if (entity.startsWith('#')) return fromCodePoint(Number(entity.slice(1)), match)

    return ENTITIES[entity.toLowerCase()] ?? match
  })
}

type HtmlPart = { text: string } | { tag: string; name: string; content: string }

const RAW_CONTENT = new Set(['script', 'style', 'title'])

const HIDDEN = new Set(['noscript', 'svg', 'nav', 'footer', 'template'])

const LINE_BREAKS = /^(br|\/p|\/li|\/h[1-6]|\/div|\/tr)$/

function findTagEnd(html: string, start: number) {
  let previous = ''

  for (let index = start; index < html.length; index++) {
    const char = html[index]

    if (char === '>') return index

    if ((char === '"' || char === "'") && previous === '=') {
      const close = html.indexOf(char, index + 1)

      if (close > 0) index = close
    }

    if (char.trim()) previous = char
  }

  return -1
}

function* scanHtml(html: string): Generator<HtmlPart> {
  const unclosed = new Set<string>()

  let position = 0

  while (position < html.length) {
    const open = html.indexOf('<', position)

    if (open < 0) {
      yield { text: html.slice(position) }

      return
    }

    if (open > position) yield { text: html.slice(position, open) }

    if (html.startsWith('<!--', open)) {
      const close = html.indexOf('-->', open + 4)

      if (close < 0) return

      position = close + 3

      continue
    }

    if (!/[a-z/!?]/i.test(html[open + 1] ?? '')) {
      yield { text: '<' }

      position = open + 1

      continue
    }

    const end = findTagEnd(html, open + 1)

    if (end < 0) return

    const tag = html.slice(open, end + 1)

    const name = tag.match(/^<(\/?[a-z][a-z\d]*)/i)?.[1].toLowerCase() ?? ''

    position = end + 1

    let content = ''

    if (RAW_CONTENT.has(name) && !unclosed.has(name)) {
      const closing = new RegExp(`</${name}\\b`, 'gi')

      closing.lastIndex = position

      const match = closing.exec(html)

      if (match) {
        content = html.slice(position, match.index)

        position = match.index
      } else {
        unclosed.add(name)
      }
    }

    yield { tag, name, content }
  }
}

function readAttribute(tag: string, name: string) {
  const match = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))

  return match?.[1] ?? match?.[2]
}

export function* findTags(html: string, name: string) {
  for (const part of scanHtml(html)) {
    if ('tag' in part && part.name === name) yield part
  }
}

export function readMeta(html: string) {
  const meta = new Map<string, string>()

  for (const { tag } of findTags(html, 'meta')) {
    const key = readAttribute(tag, 'property') ?? readAttribute(tag, 'name')

    const content = readAttribute(tag, 'content')

    if (key && content && !meta.has(key)) meta.set(key, decodeEntities(content))
  }

  return meta
}

export function toPlainText(html: string) {
  const parts: string[] = []

  let hidden: { name: string; start: number } | null = null

  for (const part of scanHtml(html)) {
    if ('text' in part) {
      parts.push(part.text)

      continue
    }

    if (hidden && part.name === `/${hidden.name}`) {
      parts.length = hidden.start

      hidden = null
    } else if (!hidden && HIDDEN.has(part.name)) {
      hidden = { name: part.name, start: parts.length }
    }

    parts.push(LINE_BREAKS.test(part.name) ? '\n' : ' ')
  }

  return decodeEntities(parts.join(''))
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ ?\n[\s]*/g, '\n')
    .trim()
}
