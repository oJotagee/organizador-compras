import { homedir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const SITE = 'https://www.loja.cofesa.com.br'
const BLOCKED =
  /captcha|verify you are human|verifique (que|se) voc[eê]|just a moment|acesso negado/i
const REFUSED = [401, 403, 429]
const LOAD_MS = 20_000
const MAX_FAILURES = 3
const STEP_MS = 300
const STILL_TURNS = 15
const MAX_TURNS = 1200

const departments = process.argv.slice(2)

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

const report = (line) => console.log(JSON.stringify(line))

const context = await chromium.launchPersistentContext(
  join(homedir(), '.compras-da-semana', 'edge'),
  {
    channel: 'msedge',
    headless: false,
    viewport: null,
  },
)

const page = context.pages()[0] ?? (await context.newPage())

const readText = () => page.innerText('body')

const products = page.locator('a[href*="/produto/"]')

async function scroll(distance) {
  await page.mouse.wheel(0, distance)
  await pause(STEP_MS)

  return page.evaluate(() => window.scrollY)
}

async function scrollToEnd() {
  let position = -1
  let still = 0
  let counted = 0

  await page.mouse.move(600, 400)

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const next = await scroll(400)

    still = next === position ? still + 1 : 0
    position = next

    if (still < STILL_TURNS) continue

    const count = await products.count()

    if (count === counted) return true

    counted = count
    still = 0
    position = await scroll(-2500)
  }

  return false
}

async function read(slug) {
  const response = await page.goto(`${SITE}/departamentos/${slug}`, {
    waitUntil: 'domcontentloaded',
  })

  if (REFUSED.includes(response?.status() ?? 0)) return { blocked: true }

  await page
    .getByText('R$')
    .first()
    .waitFor({ timeout: LOAD_MS })
    .catch(() => null)

  const isComplete = await scrollToEnd()
  const text = await readText()

  return text.includes('R$') ? { text, isComplete } : { blocked: BLOCKED.test(text) }
}

let failures = 0

try {
  for (const [index, slug] of departments.entries()) {
    if (index) await pause(3000 + Math.random() * 3000)

    let result = await read(slug).catch(() => ({}))

    if (!result.text && !result.blocked) {
      await pause(3000)

      result = await read(slug).catch(() => ({}))
    }

    report({ slug, ...result })

    failures = result.text ? 0 : failures + 1

    if (result.blocked || failures === MAX_FAILURES) break
  }
} finally {
  await context.close()
}
