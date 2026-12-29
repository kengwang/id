import { expect, test } from 'bun:test'
import { columns } from '../app/utils/relief'
import { milestones } from '../content/milestones'
import { calendarYears, timeline, towerHeight } from '../shared/city'
import history from '../content/contributions.json'

test('year boundaries include leap days and never carry over previous-year totals', () => {
  expect(timeline[0]!.date).toBe('2017-01-01')
  expect(timeline.find(day=>day.date==='2020-02-29')?.day).toBe(59)
  for(const range of calendarYears){
    const counts=(history as Record<string, number[]>)[range.year]!
    expect(timeline[range.first]!.date).toBe(range.year+'-01-01')
    expect(timeline[range.first]!.sum).toBe(counts[0])
    expect(timeline[range.last]!.sum).toBe(counts.reduce((a,b)=>a+b,0))
    expect(range.days.length).toBe(range.last-range.first+1)
  }
  expect(timeline.every((day,index)=>!index||Date.parse(day.date)-Date.parse(timeline[index-1]!.date)===86400000)).toBe(true)
  expect(towerHeight(0)).toBeLessThan(towerHeight(1))
  expect(towerHeight(1)).toBeLessThan(towerHeight(10))
})

test('every launch landmark resolves to one dated archive entry',()=>{
  const launches=milestones.filter(m=>m.mark)
  expect(timeline.filter(day=>day.landmark)).toHaveLength(launches.length)
  for(const event of launches){
    expect(timeline.find(day=>day.date===event.date)?.landmark).toEqual(event)
  }
  expect(milestones.every(m=>['github.com','blog.kengwang.com.cn'].includes(new URL(m.url).hostname))).toBe(true)
})

test('image relief preserves colour, masks transparent pixels and maps brightness to depth',()=>{
  const result=columns(new Uint8ClampedArray([0,0,0,255, 255,255,255,0, 255,255,255,255]),3,1)
  expect(result).toHaveLength(2)
  expect(result[0]?.x).toBe(-1)
  expect(result[1]?.x).toBe(1)
  expect(result[0]!.light).toBe(0)
  expect(result[1]!.light).toBeCloseTo(1)
  expect(result[1]!.colors[0]).toBe('rgb(255,255,255)')
})
