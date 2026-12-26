import { afterAll, beforeAll, expect, test } from 'bun:test'
import { createServer, type RequestListener } from 'node:http'
import type { AddressInfo } from 'node:net'
import { gzipSync } from 'node:zlib'

import { createSafeFetch, safeFetch } from '@/lib/import/safe-fetch'

let base = ''

let port = 0

const routes: Record<string, RequestListener> = {
  '/ok': (_, response) => response.setHeader('content-type', 'text/html').end('<p>oi</p>'),
  '/gzip': (_, response) => response.setHeader('content-encoding', 'gzip').end(gzipSync('oi')),
  '/bomba': (_, response) =>
    response.setHeader('content-encoding', 'gzip').end(gzipSync(Buffer.alloc(200_000))),
  '/grande': (_, response) => response.end(Buffer.alloc(200_000)),
  '/interno': (_, response) =>
    response.writeHead(302, { location: `http://127.0.0.2:${port}/ok` }).end(),
  '/volta': (_, response) => response.writeHead(302, { location: '/ok' }).end(),
  '/sempre': (_, response) => response.writeHead(302, { location: '/sempre' }).end(),
  '/erro': (_, response) => response.writeHead(403).end(),
  '/lento': () => undefined,
}

const server = createServer((request, response) => routes[request.url ?? '']?.(request, response))

beforeAll(async () => {
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))

  port = (server.address() as AddressInfo).port

  base = `http://127.0.0.1:${port}`
})

afterAll(() => {
  server.closeAllConnections()

  server.close()
})

const localFetch = (path: string) =>
  createSafeFetch({
    isAllowedAddress: (ip) => ip === '127.0.0.1',
    allowedPorts: ['', String(port)],
    maxBytes: 100_000,
    timeoutMs: 700,
  })(base + path)

const codeOf = (promise: Promise<unknown>) =>
  promise.then(
    () => 'ok',
    (error) => error.code,
  )

test('recusa protocolo, porta, senha e endereço interno', async () => {
  expect(await codeOf(safeFetch('file:///etc/passwd'))).toBe('invalid_url')
  expect(await codeOf(safeFetch('ftp://exemplo.com/a'))).toBe('invalid_url')
  expect(await codeOf(safeFetch('http://exemplo.com:8080/'))).toBe('invalid_url')
  expect(await codeOf(safeFetch('https://a:b@exemplo.com/'))).toBe('invalid_url')
  expect(await codeOf(safeFetch('texto'))).toBe('invalid_url')
  expect(await codeOf(safeFetch('http://127.0.0.1/'))).toBe('blocked')
  expect(await codeOf(safeFetch('http://2130706433/'))).toBe('blocked')
  expect(await codeOf(safeFetch('http://[::1]/'))).toBe('blocked')
  expect(await codeOf(safeFetch('http://localhost/'))).toBe('blocked')
})

test('baixa a página e segue redirecionamento permitido', async () => {
  const page = await localFetch('/volta')

  expect(page.url).toBe(`${base}/ok`)
  expect(page.contentType).toBe('text/html')
  expect(new TextDecoder().decode(page.body)).toBe('<p>oi</p>')
  expect(new TextDecoder().decode((await localFetch('/gzip')).body)).toBe('oi')
})

test('recusa redirecionamento interno, laço, excesso de tamanho e demora', async () => {
  expect(await codeOf(localFetch('/interno'))).toBe('blocked')
  expect(await codeOf(localFetch('/sempre'))).toBe('unavailable')
  expect(await codeOf(localFetch('/erro'))).toBe('unavailable')
  expect(await codeOf(localFetch('/grande'))).toBe('too_large')
  expect(await codeOf(localFetch('/bomba'))).toBe('too_large')
  expect(await codeOf(localFetch('/lento'))).toBe('timeout')
})
