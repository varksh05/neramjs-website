// The booking app's date code, written with Day.js and its utc and timezone plugins. Every library gets the same
// four functions; see ../bench-app.mjs.
import dayjs from 'dayjs'
import utc from 'dayjs/plugin/utc.js'
import timezone from 'dayjs/plugin/timezone.js'

dayjs.extend(utc)
dayjs.extend(timezone)

export const ZONE = 'America/New_York'

export function showWeek(isos) {
  return isos.map((iso) => dayjs(iso).tz(ZONE).format('YYYY-MM-DD HH:mm'))
}

export function book(wall) {
  const d = dayjs.tz(wall, ZONE)
  return [d.toISOString(), d.day()]
}

export function daySlots(date) {
  const open = dayjs.tz(`${date}T09:00`, ZONE)
  return Array.from({ length: 16 }, (_, i) => open.add(30 * i, 'minute').valueOf())
}

export function weeklySeries(wall) {
  const first = dayjs.tz(wall, ZONE)
  return Array.from({ length: 52 }, (_, i) => first.add(7 * i, 'day').toISOString())
}
