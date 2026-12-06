// The booking app's date code, written with date-fns and @date-fns/tz. Every library gets the same four functions;
// see ../bench-app.mjs.
import { addDays, addMinutes, format, getDay } from 'date-fns'
import { TZDate } from '@date-fns/tz'

export const ZONE = 'America/New_York'

const wallParts = (w) => [+w.slice(0, 4), +w.slice(5, 7) - 1, +w.slice(8, 10), +w.slice(11, 13), +w.slice(14, 16)]

export function showWeek(isos) {
  return isos.map((iso) => format(new TZDate(iso, ZONE), 'yyyy-MM-dd HH:mm'))
}

export function book(wall) {
  const d = TZDate.tz(ZONE, ...wallParts(wall))
  return [new Date(+d).toISOString(), getDay(d)]
}

export function daySlots(date) {
  const open = TZDate.tz(ZONE, ...wallParts(`${date}T09:00`))
  return Array.from({ length: 16 }, (_, i) => +addMinutes(open, 30 * i))
}

export function weeklySeries(wall) {
  const first = TZDate.tz(ZONE, ...wallParts(wall))
  return Array.from({ length: 52 }, (_, i) => new Date(+addDays(first, 7 * i)).toISOString())
}
