import OpenAI from 'openai'
import { zodTextFormat } from 'openai/helpers/zod'
import type { z } from 'zod'
import { openaiEnv } from '../env'

export type AiRequest = {
  instructions: string
  text: string
  imageDataUrl?: string
  schema: z.ZodType
  maxRetries?: number
}

export type AiClient = (request: AiRequest) => Promise<string>

const TIMEOUT_MS = 60_000

export const openaiClient: AiClient = async (request) => {
  const { instructions, text, imageDataUrl, schema, maxRetries = 1 } = request
  const env = openaiEnv()
  const client = new OpenAI({ apiKey: env.OPENAI_API_KEY, timeout: TIMEOUT_MS, maxRetries })

  const response = await client.responses.create({
    model: env.OPENAI_MODEL,
    store: false,
    instructions,
    input: [
      {
        role: 'user',
        content: [
          { type: 'input_text', text },
          ...(imageDataUrl
            ? [{ type: 'input_image' as const, image_url: imageDataUrl, detail: 'auto' as const }]
            : []),
        ],
      },
    ],
    text: { format: zodTextFormat(schema, 'answer') },
  })

  return response.output_text
}

export function parseAnswer<T>(schema: z.ZodType<T>, raw: string): T | null {
  try {
    return schema.safeParse(JSON.parse(raw)).data ?? null
  } catch {
    return null
  }
}

export const asData = (tag: string, content: string) =>
  `<${tag}>\n${content.replace(/[<>]/g, ' ')}\n</${tag}>`
