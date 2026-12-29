// Visual seed only. Always display the actual fingerprint separately.
export function chipLayout(fingerprint:string) {
  let state=17
  for (const c of fingerprint) state=(Math.imul(state,31)+c.charCodeAt(0))>>>0
  const next=()=>{ state=(Math.imul(state,1664525)+1013904223)>>>0; return state/4294967296 }
  const hue=Math.floor(next()*360)
  const pins=Array.from({length:4},()=> {
    const count=7+Math.floor(next()*6)
    return Array.from({ length:count },(_,i)=>{
      const x=22+56*i/(count-1), end=50+(x-50)*.61
      const y=17+next()*6
      return {x, end, d:'M'+x+' 12 V'+y+' L'+end+' '+(y+Math.abs(x-end)*.65)+' V34'}
    })
  })
  return {hue,pins}
}
