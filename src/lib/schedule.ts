import { normalizeText } from './text'

const DAYS: Record<string, string> = {
  domingo: 'Sunday',
  segunda: 'Monday',
  terca: 'Tuesday',
  quarta: 'Wednesday',
  quinta: 'Thursday',
  sexta: 'Friday',
  sabado: 'Saturday',
}

export function parseSchedule(day: string, hour: string) {
  const weekday = DAYS[normalizeText(day).replace(/-feira$/, '')]

  return weekday && /^([01]\d|2[0-3]):[0-5]\d$/.test(hour) ? { weekday, hour } : null
}
