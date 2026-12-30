import {idleGesture,visit,type Gesture,type Memory} from '#shared/mascot'
import {eyelids} from '../utils/facePixels'
import type {FaceMode} from '../utils/visor'
import type {Cursor} from '../utils/portraitGL'

const memoryKey='kw-portrait-v1'
const idleTimes=[11200,14500,16500,20400,24000,28200,35000,40500,50000,56000,70000,75000,89000,93000,180000]
export type Zone='hair'|'left'|'right'|'shell'

export function usePersonality(request:()=>void){
  const firstVisitThisLoad=useState('mascot-arrived',()=>false)
  const effect=ref<''|'heart'|'steam'|'question'|'sleep'|'blush'|'dots'>('')
  const gesture=ref<Gesture>('rest')
  const current=ref<FaceMode>('prompt')
  const lifted=ref(false)
  const lift={x:0,y:0,angle:0}
  let memory:Memory={visits:0,pets:0,lastDay:0}
  let lastStroke=0,stroke=0,streak=0,lastTap=0,lastPet=0
  let lookSince=0,notice=0,reachAfter=0
  let nextBlink=0,blinkAt=-1000,eyeUntil=0,previousAge=0
  let choice=Math.random(),until=0,began=-1000
  let reaction:FaceMode|undefined,action:Gesture='rest'
  let tx=0,ty=0,vx=0,vy=0,omega=0

  function save(){
    try{localStorage.setItem(memoryKey,JSON.stringify(memory))}catch{ /* optional memory */ }
  }
  function react(face:FaceMode,duration:number,move:Gesture='rest'){
    if(reaction!==face||performance.now()>=until)began=performance.now()
    until=began+duration
    reaction=face
    action=move
    request()
  }
  function arrive(){
    const now=performance.now()
    nextBlink=now+3500
    let cached=null
    try{cached=localStorage.getItem(memoryKey)}catch{ /* private browsing */ }
    const next=visit(cached,Math.floor(Date.now()/86400000))
    memory=next.memory
    if(firstVisitThisLoad.value){memory.visits--;return}
    firstVisitThisLoad.value=true
    save()
    if(next.reunion)react('surprise',3500,'wave')
    else if(memory.visits>1)react('happy',3200,'wave')
    else react('awake',2600,'wave')
  }
  function strokeHair(p:Cursor,previous:Cursor|undefined,zone:Zone,now:number){
    if(!previous)return
    const dx=Math.abs(p.x-previous.x)
    if(zone==='hair'&&dx>.003){
      if(now-lastStroke>620)stroke=0
      lastStroke=now
      stroke+=Math.min(.1,dx)
      if(stroke>(memory.pets>4 ? .12 : .2)){
        if(!lastPet||now-lastPet>2200){ memory.pets=Math.min(999,memory.pets+1);save() }
        lastPet=now
        react(stroke>.72?'squint':'happy',2250,'heart')
      }
    }
    if(Math.hypot(p.vx,p.vy)>2.2 && now-notice>2300 && now-lastPet>1400){
      notice=now;react('surprise',760)
    }
    if(zone==='left'||zone==='right'){
      if(!lookSince)lookSince=now
    }else lookSince=0
    reachAfter=(p.x<.21||p.x>.79) ? now+850:0
  }
  function poke(zone:Zone,now:number){
    if(zone==='hair'){
      if(!lastPet||now-lastPet>2200){memory.pets=Math.min(999,memory.pets+1);save()}
      lastPet=now
      react('happy',2250,'heart')
      return true
    }
    if(zone!=='left' && zone!=='right')return false
    streak=now-lastTap<1450?streak+1:1
    lastTap=now
    if(streak>=5)react('angry',2100,'push')
    else if(streak>=3)react('flat',1550,'shield')
    else react(zone==='left'?'winkL':'winkR',1200)
    return true
  }
  function carry(x:number,y:number){
    lifted.value=true
    tx=Math.max(-5,Math.min(5,x))
    ty=Math.max(-3,Math.min(3.9,y))
    request()
  }
  function release(){
    if(lifted.value){react('flat',1350);eyeUntil=performance.now()+540}
    lifted.value=false
    tx=ty=0
  }
  function resetLook(){lookSince=reachAfter=0}
  function clear(){
    release()
    lookSince=reachAfter=stroke=until=eyeUntil=0
    effect.value=''
  }
  function step(now:number,dt:number,age:number,disabled:boolean,cursor?:Cursor){
    previousAge=age
    if(now>=nextBlink){blinkAt=now;nextBlink=now+2800+Math.random()*3600}
    const night=new Date().getHours()>=23||new Date().getHours()<5
    let face:FaceMode|undefined
    let move:Gesture='rest'
    if(!disabled){
      if(lifted.value){face='surprise';move='hang'}
      else if(now<until){face=reaction;move=action}
      else if(cursor&&lookSince&&now-lookSince>2500&&now-lookSince<5100){face='shy'}
      else if(cursor&&reachAfter&&now>=reachAfter&&now-reachAfter<1850){face='near';move='reach'}
      else if(age>180000)face='off'
      else if(age>93000)face='asleep'
      else if(age>89000)face='yawn'
      else if(age>11200&&age<14500)face=cursor&&cursor.x>.5?'right':'left'
      else {
        move=idleGesture(age,night,choice)
        if(move!=='rest')face=move==='type'?'think':move==='groom'?'happy':'right'
      }
    }
    if(move==='rest'&&gesture.value!=='rest')choice=Math.random()
    gesture.value=move
    effect.value=face==='squint'||move==='heart'?'heart':face==='angry'?'steam':face==='shy'?'blush':
      face==='surprise'?'question':face==='asleep'?'sleep':face==='think'?'dots':''
    if(disabled){
      lift.x=lift.y=lift.angle=omega=vx=vy=0
    }else{
      // Fixed substeps keep the suspended head stable on slow frames.
      const steps=Math.ceil(dt*120),h=dt/steps
      const away=move==='shield'?-1.35:0
      const lean=face==='shy' ? .09 : 0
      for(let i=0;i<steps;i++){
        vx+=((tx+away-lift.x)*138-vx*15)*h
        vy+=((ty-lift.y)*156-vy*(lifted.value?16:8.5))*h
        omega+=((lean-lift.angle)*96-omega*9-vx*1.35)*h
        lift.x+=vx*h;lift.y+=vy*h;lift.angle+=omega*h
      }
    }
    const swinging= Math.abs(lift.x)+Math.abs(lift.y)+Math.abs(lift.angle)+Math.abs(vx)+Math.abs(vy)>.02
    const blink=disabled?0:Math.max(eyelids(now-blinkAt),eyelids(now-began))
    return {face,move,lift,blink,active:blink>0||swinging||lifted.value}
  }
  function due(now:number,age:number){
    return (age<93000 && now>=nextBlink) || now-blinkAt<220 || (until>0 && now>=until && now-until<600) ||
      (lookSince && now-lookSince>2400&&now-lookSince<5600) ||
      (reachAfter && now>=reachAfter && now-reachAfter<2300) ||
      idleTimes.some(t=>previousAge<t && age>=t)
  }
  return {effect,gesture,current,lifted,arrive,react,strokeHair,poke,carry,release,clear,resetLook,step,due,
    settling:()=>performance.now()<eyeUntil,
    friendly:()=>memory.pets>=4}
}
