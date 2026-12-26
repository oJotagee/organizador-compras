import { expect, test } from 'bun:test'

import { isPanelItemActive } from '@/lib/panel-nav'

test('marca o item da rota e das páginas dentro dela', () => {
  expect(isPanelItemActive('/receitas', '/receitas')).toBe(true)
  expect(isPanelItemActive('/receitas', '/receitas/abc')).toBe(true)
  expect(isPanelItemActive('/receitas', '/receitas-x')).toBe(false)
})
