import { expect, test } from 'bun:test'
import { parseSchedule } from '@/lib/schedule'

test('entende o dia e a hora do agendamento', () => {
  expect(parseSchedule('quarta', '21:00')).toEqual({ weekday: 'Wednesday', hour: '21:00' })
  expect(parseSchedule('Terça-feira', '09:30')).toEqual({ weekday: 'Tuesday', hour: '09:30' })
  expect(parseSchedule('amanhã', '21:00')).toBeNull()
  expect(parseSchedule('quarta', '25:00')).toBeNull()
  expect(parseSchedule('quarta', "21:00'; calc")).toBeNull()
})
