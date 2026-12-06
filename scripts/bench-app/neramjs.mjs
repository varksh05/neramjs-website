// The booking app's date code, written with neramjs. Every library gets the same four functions; see ../bench-app.mjs.
import { neram } from 'neramjs'

export const ZONE = 'America/New_York'

/** A week of appointments from the database (UTC ISO strings), shown in the clinic's zone. */
export function showWeek(isos) {
  return isos.map((iso) => neram(iso).tz(ZONE).format('YYYY-MM-DD HH:mm'))
}

/** A visitor picks a wall time in the clinic's zone: store it as UTC, and check it's a weekday. */
export function book(wall) {
  const d = neram.tz(wall, ZONE)
  return [d.toISOString(), d.day()]
}

/** The 30-minute slots from 09:00 to 17:00 on one date, as epoch milliseconds. */
export function daySlots(date) {
  const open = neram.tz(`${date}T09:00`, ZONE)
  return Array.from({ length: 16 }, (_, i) => +open.add(30 * i, 'minute'))
}

/** A weekly 09:00 session for a year, as UTC ISO strings. It stays at 09:00 across daylight-saving changes. */
export function weeklySeries(wall) {
  const first = neram.tz(wall, ZONE)
  return Array.from({ length: 52 }, (_, i) => first.add(7 * i, 'day').toISOString())
}
