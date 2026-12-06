// The same booking app with neramjs's optional packages doing the work they're for: @neramjs/slots builds the day's
// slots from opening hours, and @neramjs/recur expands the weekly session from an RFC 5545 rule.
import { createSlotEngine } from '@neramjs/slots'
import { rrule } from '@neramjs/recur'

export { ZONE, showWeek, book } from './neramjs.mjs'
import { ZONE } from './neramjs.mjs'

// Built once at startup, from the clinic's opening hours, as a server would.
const clinic = createSlotEngine({ tz: ZONE, duration: 30, hours: { daily: ['09:00-17:00'] } })
const NOW = '2000-01-01T00:00Z' // every benchmark date is in the future, so minNotice never applies

export function daySlots(date) {
  return clinic.slots(date, nextDay(date), { now: NOW, as: 'epoch' }).map((s) => s.start)
}

export function weeklySeries(wall) {
  return rrule({ freq: 'weekly', dtstart: wall, tz: ZONE, count: 52 }).all({ as: 'iso' })
}

const nextDay = (date) => new Date(Date.parse(`${date}T00:00Z`) + 86400e3).toISOString().slice(0, 10)
