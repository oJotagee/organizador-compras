import { expect, test } from 'bun:test'
import { creditLink, photoSource, unsplashCredit } from '@/lib/photo-url'
import { pickPhoto } from '@/lib/pick-photo'

const photos = [
  { id: 'a', description: 'a plate of food with drinks' },
  { id: 'b', description: 'grilled chicken on a table' },
  { id: 'c', description: 'chicken and rice on a white plate' },
]

test('prefere a foto cuja descrição combina com o prato', () => {
  expect(pickPhoto(photos, 'chicken rice plate', new Set())?.id).toBe('c')
})

test('não repete foto já usada em outra receita', () => {
  expect(pickPhoto(photos, 'chicken rice plate', new Set(['c']))?.id).toBe('b')
})

test('nenhuma foto combina: fica sem foto, nunca com a errada', () => {
  expect(pickPhoto(photos, 'fish stew plate', new Set())).toBeNull()
})

test('o crédito do Unsplash leva ao perfil do fotógrafo', () => {
  const credit = unsplashCredit({ name: 'Ana', username: 'ana-foto' })

  expect(creditLink(credit)).toStartWith('https://unsplash.com/@ana-foto?utm_source=')
  expect(creditLink('Foto de Ana, CC BY 2.0')).toBeNull()
})

test('foto do Unsplash vem do endereço deles, no tamanho pedido', () => {
  expect(photoSource('https://images.unsplash.com/photo-1?w=1080&q=80', 480)).toEqual({
    src: 'https://images.unsplash.com/photo-1?w=480&q=80',
    unoptimized: true,
  })

  expect(photoSource('/receitas/canja.webp', 480)).toEqual({ src: '/receitas/canja.webp' })
})
