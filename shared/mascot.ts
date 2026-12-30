export type Gesture='rest'|'wave'|'heart'|'shield'|'push'|'tinker'|'cube'|'type'|'coffee'|'reach'|'groom'|'repair'|'hang'|'turn'
export type Skin='plain'|'builder'|'miner'|'engineer'|'mail'|'chip'|'panic'|'key'|'tool'|'confused'
export type Memory={visits:number; pets:number; lastDay:number}
export function visit(raw:string|null,day:number){
  let saved:Partial<Memory>={}
  try{ saved=JSON.parse(raw||'{}')??{} }catch{ /* Ignore invalid local data. */ }
  const positive=(n:unknown)=>typeof n==='number' && Number.isSafeInteger(n) && n>0 ? n : 0
  const lastDay=positive(saved.lastDay)
  return {memory:{visits:Math.min(999,positive(saved.visits)+1),pets:Math.min(999,positive(saved.pets)),lastDay:day},reunion:lastDay>0&&day-lastDay>=7}
}
export function idleGesture(ms:number,night:boolean,choice:number):Gesture{
  if(ms>=16500&&ms<20400)return 'groom'
  if(ms>=24000&&ms<28200)return 'tinker'
  if(ms>=35000&&ms<40500)return choice<.5?'cube':'tinker'
  if(ms>=50000&&ms<56000)return night?'coffee':'type'
  if(ms>=70000&&ms<75000)return choice<.5?'coffee':'cube'
  return 'rest'
}
export function bounce(value:number,velocity:number,min:number,max:number,dt:number){
  const next=value+velocity*dt
  const hit=next<min||next>max
  return {value:Math.max(min,Math.min(max,next)),velocity:velocity*Math.exp(-dt*3.5)*(hit?-.62:1),hit}
}
export function hitZone(part:number,x:number,y:number){
  if(part===1)return 'hair'
  if(part===2&&Math.abs(x)>=2&&Math.abs(x)<=4&&y>=-1&&y<=3)return x<0?'left':'right'
  return 'shell'
}
