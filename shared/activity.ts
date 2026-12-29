import type { Activity } from './types'

// Group the public events present in the snapshot by Shanghai calendar date.
export function activityDays(events: Activity[]) {
  const groups = new Map<string, Activity[]>()
  for (const event of events) {
    const date = new Date(Date.parse(event.createdAt) + 8 * 3600000).toISOString().slice(0, 10)
    const group = groups.get(date) ?? []
    group.push(event)
    groups.set(date, group)
  }
  return groups
}

export function monthGrid(month: string) {
  if (!month) return []
  const first = new Date(month + '-01T00:00:00Z')
  const start = (first.getUTCDay() + 6) % 7
  const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth()+1, 0)).getUTCDate()
  return Array.from({ length: count }, (_, i) => ({
    date: month + '-' + String(i+1).padStart(2,'0'),
    number: i+1,
    column: i === 0 ? start+1 : undefined,
  }))
}
