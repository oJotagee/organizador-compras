import { expect, test } from 'bun:test'

import { matchesSearch, recipesHref, sourceLabel } from '@/lib/recipe-list'

test('busca sem acento e sem diferença de maiúscula', () => {
  expect(matchesSearch('Pão de queijo', 'PAO')).toBe(true)
  expect(matchesSearch('Pão de queijo', '  ')).toBe(true)
  expect(matchesSearch('Pão de queijo', 'bolo')).toBe(false)
})

test('mostra de onde a receita veio', () => {
  expect(sourceLabel('SOCIAL', 'https://www.instagram.com/reel/a/')).toBe('Instagram')
  expect(sourceLabel('SOCIAL', 'https://vm.tiktok.com/a/')).toBe('TikTok')
  expect(sourceLabel('SOCIAL', null)).toBe('Rede social')
  expect(sourceLabel('SITE', 'https://www.panelinha.com.br/x')).toBe('panelinha.com.br')
  expect(sourceLabel('MANUAL', null)).toBe('Criada por você')
})

test('mantém os outros filtros ao montar o endereço', () => {
  expect(recipesHref({})).toBe('/receitas')
  expect(recipesHref({ search: 'pão', folderId: 'f1', lunchbox: true })).toBe(
    '/receitas?busca=p%C3%A3o&pasta=f1&marmita=1',
  )
})
