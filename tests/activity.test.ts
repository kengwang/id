import { test, expect } from 'bun:test'
import { activityDays, monthGrid } from '../shared/activity'

test('activity days follow Shanghai midnight and retain event order', () => {
  const events = ['2026-05-31T16:24:00Z', '2026-05-31T16:00:00Z', '2026-05-31T15:59:59Z']
    .map((createdAt, index) => ({ createdAt, id: String(index), repo: '', detail: '', url: '', title: '', type: '' }))
  const groups = activityDays(events)
  expect(groups.size).toBe(2)
  expect(groups.get('2026-05-31')).toEqual(events.slice(2))
  expect(groups.get('2026-06-01')).toEqual(events.slice(0, 2))
  expect(activityDays([]).size).toBe(0)
})

test('calendar uses Monday first, supports leap years and empty data', () => {
  expect(monthGrid('2024-02')).toHaveLength(29)
  expect(monthGrid('2026-02')).toHaveLength(28)
  expect(monthGrid('2026-06')[0]).toEqual({ date:'2026-06-01', number:1, column:1 })
  expect(monthGrid('2026-11')[0]!.column).toBe(7)
  expect(monthGrid('')).toEqual([])
})
