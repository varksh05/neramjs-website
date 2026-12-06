// The booking app's date code, written with Luxon. Every library gets the same four functions; see ../bench-app.mjs.
import { DateTime } from 'luxon'

export const ZONE = 'America/New_York'

export function showWeek(isos) {
  return isos.map((iso) => DateTime.fromISO(iso, { zone: ZONE }).toFormat('yyyy-MM-dd HH:mm'))
}

export function book(wall) {
  const d = DateTime.fromISO(wall, { zone: ZONE })
  return [d.toUTC().toISO(), d.weekday % 7]
}

export function daySlots(date) {
  const open = DateTime.fromISO(`${date}T09:00`, { zone: ZONE })
  return Array.from({ length: 16 }, (_, i) => open.plus({ minutes: 30 * i }).toMillis())
}

export function weeklySeries(wall) {
  const first = DateTime.fromISO(wall, { zone: ZONE })
  return Array.from({ length: 52 }, (_, i) => first.plus({ days: 7 * i }).toUTC().toISO())
}
