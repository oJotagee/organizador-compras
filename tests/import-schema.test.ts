import { expect, test } from 'bun:test'

import { importSchema } from '@/app/(painel)/receitas/_components/import-schema'

const messageOf = (input: object) => importSchema.safeParse(input).error?.issues[0].message

test('aceita link, texto e foto', () => {
  expect(messageOf({ type: 'link', link: 'https://site.com/bolo' })).toBeUndefined()
  expect(messageOf({ type: 'text', text: '3 ovos e farinha' })).toBeUndefined()
  expect(messageOf({ type: 'photo', photo: new File(['x'], 'a.jpg') })).toBeUndefined()
})

test('explica o que falta', () => {
  expect(messageOf({ type: 'link', link: ' ' })).toBe('Cole o link da receita')
  expect(messageOf({ type: 'text', text: 'oi' })).toBe('Cole o texto completo da receita')
  expect(messageOf({ type: 'photo', photo: new File([], 'a.jpg') })).toBe('Escolha uma foto')
})

test('guarda o link original quando a legenda é colada', () => {
  const parse = (link: string) =>
    importSchema.parse({ type: 'text', text: '3 ovos e farinha', link })

  expect(parse('https://www.instagram.com/reel/abc/')).toMatchObject({
    link: 'https://www.instagram.com/reel/abc/',
  })
  expect(parse('javascript:alert(1)').link).toBeUndefined()
  expect(parse('').link).toBeUndefined()
})
