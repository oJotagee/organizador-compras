import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scryptAsync = promisify<string, Buffer, number, Buffer>(scrypt)

const KEY_LENGTH = 64

export async function hashPassword(password: string) {
  const salt = randomBytes(16)

  const key = await scryptAsync(password, salt, KEY_LENGTH)

  return `scrypt$${salt.toString('base64')}$${key.toString('base64')}`
}

export async function verifyPassword(password: string, stored: string) {
  const [scheme, salt, hash] = stored.split('$')

  if (scheme !== 'scrypt' || !salt || !hash) return false

  const expected = Buffer.from(hash, 'base64')

  if (expected.length !== KEY_LENGTH) return false

  const key = await scryptAsync(password, Buffer.from(salt, 'base64'), KEY_LENGTH)

  return timingSafeEqual(key, expected)
}
