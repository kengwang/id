import type { Skin } from '#shared/mascot'

type EventName=Skin|'thinking'|'loading'|'city'|'dig'|'awake'|'day'|'night'
export function usePetEvent(){
  const cue=useState('mascot-cue',()=>({name:'plain' as EventName,until:0}))
  function show(name:EventName,ms=2200){
    if(import.meta.client && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      cue.value={name,until:Date.now()+ms}
  }
  return {cue,show}
}
