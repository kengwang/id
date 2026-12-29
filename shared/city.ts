import history from '../content/contributions.json'
import { milestones } from '../content/milestones'

const years=Object.keys(history).sort()
const landmarks=new Map(milestones.filter(m=>m.mark).map(m=>[m.date,m]))
export const timeline = years.flatMap(year => {
  let sum=0
  return (history as Record<string,number[]>)[year]!.map((count,day)=>{
    const date=new Date(Date.UTC(+year,0,day+1)).toISOString().slice(0,10)
    sum+=count
    return {date,year,day,count,sum,landmark:landmarks.get(date)}
  })
})
export const calendarYears = years.map(year=>{
  const days=timeline.filter(t=>t.year===year)
  const first=timeline.indexOf(days[0]!)
  return {year,days,first,last:first+days.length-1}
})
export const towerHeight=(n:number)=>n?4+Math.log2(1+n)*12:2
