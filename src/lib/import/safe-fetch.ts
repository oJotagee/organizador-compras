import { lookup as dnsLookup } from 'node:dns'
import { request as httpRequest, type IncomingMessage } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { isIP, type LookupFunction } from 'node:net'
import { createBrotliDecompress, createGunzip, createInflate } from 'node:zlib'

import { isPublicAddress } from './public-address'

type ImportErrorCode = 'invalid_url' | 'blocked' | 'too_large' | 'timeout' | 'unavailable'

export class ImportError extends Error {
  constructor(
    readonly code: ImportErrorCode,
    readonly status?: number,
  ) {
    super(code)
  }
}

type SafeFetchOptions = {
  isAllowedAddress: (ip: string) => boolean
  allowedPorts: string[]
  maxBytes: number
  timeoutMs: number
}

const MAX_REDIRECTS = 3

const HEADERS = {
  'user-agent': 'Mozilla/5.0 (compatible; RecipeImporter/1.0)',
  accept: 'text/html,application/xhtml+xml,image/*;q=0.9,*/*;q=0.5',
  'accept-language': 'pt-BR,pt;q=0.9,en;q=0.5',
  'accept-encoding': 'gzip, deflate, br',
}

const DECODERS: Record<string, () => NodeJS.ReadWriteStream> = {
  gzip: createGunzip,
  deflate: createInflate,
  br: createBrotliDecompress,
}

export function createSafeFetch(options: SafeFetchOptions) {
  const { isAllowedAddress, allowedPorts, maxBytes, timeoutMs } = options

  const lookup: LookupFunction = (hostname, lookupOptions, callback) => {
    dnsLookup(hostname, { ...lookupOptions, all: true }, (error, addresses) => {
      if (error) return callback(error, '')

      if (!addresses.length || !addresses.every(({ address }) => isAllowedAddress(address))) {
        return callback(new ImportError('blocked'), '')
      }

      if (lookupOptions.all) return callback(null, addresses)

      callback(null, addresses[0].address, addresses[0].family)
    })
  }

  function parseUrl(value: string, base?: string) {
    const url = URL.parse(value, base)

    if (!url || !['http:', 'https:'].includes(url.protocol)) throw new ImportError('invalid_url')

    if (url.username || url.password || !allowedPorts.includes(url.port)) {
      throw new ImportError('invalid_url')
    }

    const host = url.hostname.replace(/^\[|\]$/g, '')

    if (isIP(host) && !isAllowedAddress(host)) throw new ImportError('blocked')

    return url
  }

  const open = (url: URL, signal: AbortSignal) =>
    new Promise<IncomingMessage>((resolve, reject) => {
      const request = url.protocol === 'https:' ? httpsRequest : httpRequest

      request(url, { lookup, signal, headers: HEADERS, agent: false }, resolve)
        .on('error', reject)
        .end()
    })

  function read(response: IncomingMessage) {
    return new Promise<Uint8Array>((resolve, reject) => {
      const decoder = DECODERS[response.headers['content-encoding'] ?? '']?.()

      const stream = decoder ? response.pipe(decoder) : response

      const chunks: Buffer[] = []

      let size = 0

      response.on('error', reject)

      response.on('aborted', () => reject(new ImportError('unavailable')))

      stream.on('error', reject)

      stream.on('data', (chunk: Buffer) => {
        size += chunk.length

        if (size > maxBytes) {
          reject(new ImportError('too_large'))

          response.destroy()

          return
        }

        chunks.push(chunk)
      })

      stream.on('end', () => resolve(new Uint8Array(Buffer.concat(chunks))))
    })
  }

  async function follow(value: string, signal: AbortSignal) {
    let url = parseUrl(value)

    for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
      const response = await open(url, signal)

      const { location } = response.headers

      const status = response.statusCode ?? 0

      if (status >= 300 && status < 400 && location) {
        response.destroy()

        url = parseUrl(location, url.href)

        continue
      }

      if (status !== 200) {
        response.destroy()

        throw new ImportError('unavailable', status)
      }

      return {
        url: url.href,
        contentType: response.headers['content-type'] ?? '',
        body: await read(response),
      }
    }

    throw new ImportError('unavailable')
  }

  return async (value: string) => {
    const controller = new AbortController()

    let timer: ReturnType<typeof setTimeout> | undefined

    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new ImportError('timeout'))

        controller.abort()
      }, timeoutMs)
    })

    try {
      return await Promise.race([follow(value, controller.signal), timeout])
    } catch (error) {
      throw error instanceof ImportError ? error : new ImportError('unavailable')
    } finally {
      clearTimeout(timer)
    }
  }
}

export const safeFetch = createSafeFetch({
  isAllowedAddress: isPublicAddress,
  allowedPorts: ['', '80', '443'],
  maxBytes: 5 * 1024 * 1024,
  timeoutMs: 10_000,
})
