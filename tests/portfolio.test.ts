import { test, expect } from 'bun:test'
import { profileCard, wantsCard } from '../shared/card'
import { chipLayout } from '../shared/chip'
import { readCalendar } from '../scripts/lib/calendar'
import { onRequest } from '../functions/index'
import data from '../content/contributions.json'
import keys from '../content/keys.generated.json'

test('curl and explicit plain text use the card, browser requests stay HTML',async()=>{
  expect(wantsCard(new Headers({'user-agent':'curl/8.8','accept':'*/*'}))).toBe(true)
  expect(wantsCard(new Headers({'user-agent':'curl/8.8','accept':'text/html'}))).toBe(false)
  expect(wantsCard(new Headers({'accept':'text/plain'}))).toBe(true)
  expect(wantsCard(new Headers({'accept':'application/json'}))).toBe(false)
  expect(profileCard('/id/')).toContain('/id/keys/ssh.pub')
  const next=async()=>new Response('homepage',{headers:{'Vary':'Accept-Encoding'}})
  const url='https://example.org/'
  const plain=await onRequest({request:new Request(url,{headers:{'user-agent':'curl/9'}}),next})
  expect(plain.headers.get('Content-Type')).toStartWith('text/plain')
  expect(await plain.text()).toBe(profileCard('/'))
  const browser=await onRequest({request:new Request(url),next})
  expect(await browser.text()).toBe('homepage')
  expect(browser.headers.get('vary')).toInclude('User-Agent')
  expect(browser.headers.get('vary')).toInclude('Accept-Encoding')
})

test('the calendar requires contiguous public days, regardless of table ordering',()=>{
  const cell=(n:number,count:string)=>'<td data-date="2024-01-0'+n+'" id="contribution-day-component-'+n+'"></td><tool-tip for="contribution-day-component-'+n+'">'+count+' contributions on January '+n+'</tool-tip>'
  expect(readCalendar(cell(2,'No')+cell(1,'13'),2024,'2024-01-02')).toEqual([13,0])
  expect(()=>readCalendar(cell(2,'13'),2024,'2024-01-02')).toThrow()
  expect(()=>readCalendar('<html>rate limit</html>',2024,'2024-01-02')).toThrow()
  const years=Object.keys(data)
  for(const [y,values] of Object.entries(data)){
    const length=(Date.UTC(+y+1,0,1)-Date.UTC(+y,0,1))/86400000
    if(y!==years.at(-1))expect(values.length).toBe(length)
    expect(values.length).toBeGreaterThan(0)
    expect(values.length).toBeLessThanOrEqual(length)
    expect(values.every(value=>Number.isSafeInteger(value)&&value>=0)).toBe(true)
  }
})

test('chip artwork is stable and key-specific, including changes at the end of a fingerprint',()=>{
  const shapes=keys.map(key=>chipLayout(key.fingerprint))
  expect(new Set(shapes.map(shape=>JSON.stringify(shape))).size).toBe(keys.length)
  expect(shapes[0]).toEqual(chipLayout(keys[0]!.fingerprint))
  expect(shapes[0]).not.toEqual(chipLayout(keys[0]!.fingerprint+'A'))
  expect(shapes.every(s=>s.pins.length===4 && s.pins.every(side=>side.length>=7 && side.length<=12))).toBe(true)
})
