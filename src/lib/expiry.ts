export type ExpiryStatus = 'expired' | 'soon' | 'ok' | 'none'

const DAY_MS = 86_400_000

const SOON_DAYS = 3

const saoPaulo = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export const todayInSaoPaulo = (now: Date) => saoPaulo.format(now)

export const shortDate = (date: Date) =>
  todayInSaoPaulo(date).slice(5).split('-').reverse().join('/')

const daysUntil = (date: string, today: string) => (Date.parse(date) - Date.parse(today)) / DAY_MS

export function expiryStatus(expiresAt: string | null, today: string): ExpiryStatus {
  if (!expiresAt) return 'none'

  const days = daysUntil(expiresAt, today)

  if (days < 0) return 'expired'

  return days <= SOON_DAYS ? 'soon' : 'ok'
}

export function expiryLabel(expiresAt: string | null, today: string) {
  if (!expiresAt) return ''

  const days = daysUntil(expiresAt, today)

  if (days === 0) return 'Vence hoje'

  if (days === 1) return 'Vence amanhã'

  const [year, month, day] = expiresAt.split('-')

  const date = today.startsWith(year) ? `${day}/${month}` : `${day}/${month}/${year}`

  return `${days < 0 ? 'Venceu' : 'Vence'} em ${date}`
}
