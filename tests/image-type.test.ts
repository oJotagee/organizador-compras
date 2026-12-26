import { expect, test } from 'bun:test'

import { detectImageType } from '@/lib/image-type'

const bytes = (...values: number[]) => new Uint8Array([...values, ...Array(12).fill(0)])

test('confere o tipo pelos primeiros bytes', () => {
  expect(detectImageType(bytes(0xff, 0xd8, 0xff))).toBe('image/jpeg')
  expect(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a))).toBe('image/png')
  expect(detectImageType(new TextEncoder().encode('RIFF0000WEBPVP8 '))).toBe('image/webp')
  expect(detectImageType(new TextEncoder().encode('RIFF0000WAVEfmt '))).toBeNull()
  expect(detectImageType(new TextEncoder().encode('<svg onload="x">'))).toBeNull()
  expect(detectImageType(new Uint8Array())).toBeNull()
})
