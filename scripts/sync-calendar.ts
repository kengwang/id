import { readCalendar } from './lib/calendar'

const path = 'content/contributions.json'
const file = Bun.file(path)
const history:Record<string,number[]> = await file.exists() ? await file.json() : {}
const until = process.env.CALENDAR_THROUGH || new Date().toISOString().slice(0,10)
const last = Number(until.slice(0,4))
for (let year=last; year>=2017; year--) {
  const from = year+'-01-01'
  const to = year===last ? until : year+'-12-31'
  const length = (Date.parse(to)-Date.parse(from))/86400000+1
  if (year!==last && history[year]?.length===length && !Bun.argv.includes('--all')) continue
  try {
    const response = await fetch('https://github.com/users/kengwang/contributions?from='+from+'&to='+to,{
      headers:{'Accept-Language':'en-US'}, signal:AbortSignal.timeout(15000)
    })
    if (!response.ok) throw new Error('HTTP '+response.status)
    const days = readCalendar(await response.text(),year,to)
    if (days.length!==length) throw new Error('Unexpected calendar length')
    history[year]=days
    console.log(year,days.length,'days,',days.reduce((a,b)=>a+b,0),'contributions')
  } catch (error) {
    console.warn('Retaining saved calendar for '+year, String(error))
  }
}
if (!Object.keys(history).length) throw new Error('No public contribution data')
await Bun.write(path,JSON.stringify(history,null,0)+'\n')
