export interface DockBounds { top:number; bottom:number; left:number; right:number }

// The last 14% of the large canvas contains the shadow, not the head.
export function flightProgress(top:number,height:number,header:number){
  if(height<=0)return 0
  return Math.min(1,Math.max(0,(header-top)/(.86*height)))
}

function ease(t:number){
  const n=Math.max(0,Math.min(1,t))
  return n*n*(3-2*n)
}

// Both canvases meet at the same screen position and scale. Shrink first,
// bank toward the edge, then descend and deploy the jets during landing.
export function flightPose(t:number, hero:{left:number;top:number;width:number;height:number},
  header:number,dock:{x:number;y:number;size:number}){
  const mix=ease(t)
  const bank=1-(1-mix)**2
  const shrink=1-(1-mix)**3
  const width=hero.width+(dock.size*1.4-hero.width)*shrink
  const startX=hero.left+hero.width/2
  const startY=Math.max(header,hero.top)+hero.height*(.5-.86*t)
  const x=startX+(dock.x+dock.size/2-startX)*bank
  const y=startY+(dock.y+dock.size*.375-startY)*mix*t
  const tilt=(dock.x>startX?1:-1)*9*Math.sin(2*Math.PI*mix)
  return {x,y,width,tilt,blend:ease((t-.79)/.21),decor:ease(1-t/.38)}
}

// Choose the nearest clear landing spot without changing the user's preferred side.
export function dockHeight(preferred:number, low:number, high:number, x:number, size:number, controls:DockBounds[]) {
  const clamp=(y:number)=>Math.max(low,Math.min(high,y))
  const target=clamp(preferred)
  const near=controls.filter(r=>r.right>x && r.left<x+size && r.bottom>low && r.top<high+size)
  const spots=[target,...near.flatMap(r=>[clamp(r.top-size-10),clamp(r.bottom+10)])]
  let best=target, score=Infinity
  for(const y of spots){
    const overlap=near.reduce((total,r)=>total+Math.max(0,Math.min(y+size,r.bottom)-Math.max(y,r.top)),0)
    const cost=overlap*100+Math.abs(target-y)
    if(cost<score){best=y;score=cost}
  }
  return best
}
