// Parse only public calendar cells, never account-specific repository metadata.
export function readCalendar(html: string, year:number, until:string) {
  const counts = new Map<string,number>()
  for (const [,id,quantity] of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-component-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on /gi)) {
    counts.set(id!, quantity!.toLowerCase()==='no' ? 0 : Number(quantity!.replaceAll(',','')))
  }
  const days = new Map<string,number>()
  for (const [tag] of html.matchAll(/<td\s[^>]*data-date="[^"]+"[^>]*>/g)) {
    const date = tag.match(/data-date="([^"]+)"/)?.[1]
    const id = tag.match(/\bid="([^"]+)"/)?.[1]
    const count = id && counts.get(id)
    if (date?.startsWith(year+'-') && date<=until && typeof count==='number' && Number.isSafeInteger(count)) days.set(date,count)
  }
  const result:number[] = []
  for (let day=Date.UTC(year,0,1); day<Date.UTC(year+1,0,1); day+=86400000) {
    const date = new Date(day).toISOString().slice(0,10)
    if (date>until) break
    const count = days.get(date)
    if (count===undefined) throw new Error('Incomplete public calendar at '+date)
    result.push(count)
  }
  if (!result.length) throw new Error('Empty calendar')
  return result
}
