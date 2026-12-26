import { expect, test } from 'bun:test'

import { isPublicAddress } from '@/lib/import/public-address'

const BLOCKED = [
  '127.0.0.1',
  '10.0.0.1',
  '172.16.0.1',
  '192.168.0.1',
  '169.254.169.254',
  '100.64.0.1',
  '0.0.0.0',
  '224.0.0.1',
  '255.255.255.255',
  '::',
  '::1',
  'fc00::1',
  'fe80::1',
  '::ffff:127.0.0.1',
  '::ffff:7f00:1',
  '64:ff9b::7f00:1',
  '2002:7f00:1::',
  'texto',
]

test('recusa endereços internos', () => {
  expect(BLOCKED.filter(isPublicAddress)).toEqual([])
})

test('aceita endereços públicos', () => {
  expect(isPublicAddress('8.8.8.8')).toBe(true)
  expect(isPublicAddress('2606:4700:4700::1111')).toBe(true)
})
