<script setup lang="ts">
import { createPortrait } from '../utils/voxel'
import type { FaceMode } from '../utils/visor'
import { dockHeight,flightPose,flightProgress } from '#shared/dock'
import { bounce, type Skin } from '#shared/mascot'

const props=defineProps<{anchor:HTMLElement; offline:boolean; pixel:boolean}>()
const button=ref<HTMLButtonElement>()
const canvas=ref<HTMLCanvasElement>()
const active=ref(false), dragging=ref(false), hover=ref(false), left=ref(false)
const landing=ref(false)
const direction=ref(0)
const progress=ref(0)
const focused=ref(false)
const {cue}=usePetEvent()
const gear=ref<Skin>('plain')
const peeking=ref(false),coasting=ref(false),sitting=ref(false)
const mood=ref<FaceMode>()
let moodTimer:ReturnType<typeof setTimeout>, costumeTimer:ReturnType<typeof setTimeout>
let perchTimer:ReturnType<typeof setTimeout>
let airborne=0, vx=0, vy=0, pointerTime=0, ahead=0
function feel(mode:FaceMode,duration:number){
  if(motion.matches)return
  clearTimeout(moodTimer)
  mood.value=mode
  moodTimer=setTimeout(()=>{mood.value=undefined},duration)
}
function outfit(){
  if(!active.value || motion.matches)return
  const mine=document.querySelector('#underground')?.getBoundingClientRect()
  const city=document.querySelector('.city')?.getBoundingClientRect()
  gear.value=mine&&mine.top<innerHeight*.82?'miner':
    city&&city.top<innerHeight*.8&&city.bottom>minY?'builder':'plain'
}
watch(cue,({name,until})=>{
  if(!active.value || motion.matches)return
  clearTimeout(costumeTimer)
  const duration=Math.max(0,until-Date.now())
  if(name==='city')gear.value='builder'
  else if(name==='dig')gear.value='miner'
  else if(name==='mail'){gear.value='mail';feel('happy',duration)}
  else if(name==='thinking')feel('think',duration)
  else if(name==='loading')feel('busy',duration)
  else if(name==='night'||name==='day')feel('squint',750)
  else if(name==='plain'){mood.value=undefined;outfit()}
  costumeTimer=setTimeout(outfit,duration)
})
let renderer:ReturnType<typeof createPortrait>|undefined
let header:HTMLElement|null
let resize:ResizeObserver
let frame=0, previousY=0, size=0, preferred=1
let hold:{id:number;x:number;y:number;dx:number;dy:number}|undefined
let moved=false
let settle:ReturnType<typeof setTimeout>, rest:ReturnType<typeof setTimeout>
let motion:MediaQueryList
let minY=0,maxY=0,minX=0,maxX=0
let dockX=0,dockY=0,fraction=0,lastFrame=0,departure=0
let initialized=false
let asleep=false

function paint(){
  if(!(active.value||landing.value) || !canvas.value)return
  renderer ??= createPortrait(canvas.value.getContext('2d')!)
  let face:FaceMode='prompt'
  if(props.offline) face='offline'
  else if(dragging.value)face='near'
  else if(coasting.value)face='dizzy'
  else if(mood.value)face=mood.value
  else if(hover.value||focused.value)face='up'
  else if(peeking.value)face=left.value?'right':'peek'
  else if(direction.value)face=direction.value>0?'down':'awake'
  else if(asleep&&!motion.matches)face='asleep'
  renderer((left.value?-1:1)*(hover.value ? .25 : .53),.31,0,face)
}
watch([active,landing,left,dragging,hover,focused,direction,mood,coasting,peeking,()=>props.offline],paint,{flush:'post'})
function wake(){
  if(asleep){asleep=false;paint()}
  clearTimeout(rest)
  rest=setTimeout(()=>{asleep=true;paint()},18000)
}
function bounds(){
  const el=button.value!
  size=el.offsetWidth
  const edge=innerWidth<768?10:22
  minY=(header?.getBoundingClientRect().bottom||0)+16
  maxY=Math.max(minY,innerHeight-size-edge-12-parseFloat(getComputedStyle(el).getPropertyValue('padding-bottom')))
  minX=edge;maxX=Math.max(edge,document.documentElement.clientWidth-edge-size)
}
function place(x:number,y:number){
  dockX=Math.round(x)
  dockY=Math.round(y)
  const style=button.value!.style
  style.setProperty('--x',dockX+'px')
  style.setProperty('--y',dockY+'px')
}
function land(offset=0){
  if(!button.value || hold || coasting.value)return
  bounds()
  const x=left.value?minX:maxX
  const desired=minY+preferred*(maxY-minY)
  const controls=Array.from(document.querySelectorAll<HTMLElement>(
    'main a,main button,main select,main input,main h2,main p,.days,.activity-list time,.skyline,.sync-status,footer a,footer button'
  )).map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height)
    .map(r=>({left:r.left,right:r.right,top:r.top-6-offset,bottom:r.bottom+6-offset}))
  // On dense pages stay within reach of the user's chosen corner.
  const reach=innerWidth<768?size*4:size*2
  place(x,dockHeight(desired,Math.max(minY,desired-reach),Math.min(maxY,desired+reach),x,size,controls))
}
function perch(){
  if(!active.value || motion.matches || dragging.value || peeking.value || coasting.value || focused.value || hover.value)return
  const targets=document.querySelectorAll('.dig,.key-links .key-art,.project-art,.city .built polygon:first-of-type,.stratum h3')
  for(const target of targets){
    const r=target.getBoundingClientRect()
    const x=target.matches('polygon')?r.left+(r.width-size)/2:left.value?r.left:r.right-size
    const y=r.top-size-5
    if(y<minY||y>maxY||Math.abs(x-dockX)>size*2.2||Math.abs(y-dockY)>size*3)continue
    const blocked=Array.from(document.querySelectorAll('main a,main button,main input,main select,main p,footer a,footer button,h2,h3,time'))
      .some(el=>{const b=el.getBoundingClientRect();return b.bottom>y-5 && b.top<y+size && b.left<x+size && b.right>x})
    if(blocked || (target.matches('polygon') && (r.height<4 || target.closest('.playing'))))continue
    sitting.value=true
    place(Math.max(minX,Math.min(maxX,x)),y)
    feel('squint',1100)
    return
  }
}
function stopFlight(){
  cancelAnimationFrame(airborne)
  coasting.value=false
  sitting.value=false
  clearTimeout(perchTimer)
}
function toss(){
  coasting.value=true
  let start=performance.now(), time=start, x=dockX, y=dockY
  function step(now:number){
    const dt=Math.min(.04,Math.max(0,now-time)/1000)
    time=now
    const horizontal=bounce(x,vx,minX,maxX,dt)
    const vertical=bounce(y,vy,minY,maxY,dt)
    x=horizontal.value;y=vertical.value
    vx=horizontal.velocity;vy=vertical.velocity
    place(x,y)
    if(Math.hypot(vx,vy)>110 && now-start<690 && !motion.matches)airborne=requestAnimationFrame(step)
    else{
      coasting.value=false
      preferred=(y-minY)/Math.max(1,maxY-minY)
      left.value=x+size/2<innerWidth/2
      feel('dizzy',1300)
      land()
    }
  }
  airborne=requestAnimationFrame(step)
}
function fly(rect:DOMRect,edge:number){
  const endY=dockY+departure*Math.max(0,(fraction-.9)*10)
  const {x,y,width,tilt,blend,decor}=flightPose(fraction,rect,edge,{x:dockX,y:endY,size})
  const style=props.anchor.style
  style.setProperty('--flight-width',rect.width+'px')
  style.setProperty('--flight-height',rect.height+'px')
  style.setProperty('--takeoff','translate3d('+(x-rect.width/2)+'px,'+(y-rect.height/2)+'px,0) rotate('+tilt+'deg) scale('+width/rect.width+')')
  style.setProperty('--head-opacity',String(Math.min(1,(1-blend)*4)))
  style.setProperty('--scene-opacity',String(decor))
  landing.value=blend>0
  if(landing.value){
    const mini=button.value!.style
    mini.setProperty('--arrival','translate3d('+(x-dockX-size/2)+'px,'+(y-dockY-size*.375)+'px,0) rotate('+tilt+'deg) scale('+width/(size*1.4)+')')
    mini.setProperty('--blend',String(blend))
  }
}
function update(now:number){
  frame=0
  const rect=props.anchor.getBoundingClientRect()
  const edge=header?.getBoundingClientRect().bottom||0
  const delta=scrollY-previousY
  if(delta || motion.matches)stopFlight()
  if(motion.matches){peeking.value=false;gear.value='plain';mood.value=undefined}
  previousY=scrollY
  const target=flightProgress(rect.top,rect.height,edge)
  const previous=fraction
  // Follow normal scrolling exactly. Limit travel per frame for PageDown,
  // anchor jumps and fast flicks so that neither endpoint can be skipped.
  const step=Math.min(48,Math.max(1,now-lastFrame))/360
  fraction=motion.matches ? Number(target===1) : !initialized ? target :
    previous+Math.max(-step,Math.min(step,target-previous))
  lastFrame=now
  initialized=true
  if(Math.abs(target-fraction)<.0001)fraction=target
  else schedule()
  active.value=fraction===1
  const flying=fraction>0 && fraction<1
  props.anchor.toggleAttribute('data-flying',flying)
  props.anchor.toggleAttribute('data-docked',active.value)
  if(!flying)landing.value=false
  if(!active.value){
    peeking.value=false
    gear.value='plain'
    stopFlight()
    hold=undefined;dragging.value=false;direction.value=0
    hover.value=false
    clearTimeout(settle);clearTimeout(rest)
    if(!flying)return
  }
  if(previous===0 || !size || (flying && (previous===1 || button.value!.offsetWidth!==size))){
    const from=dockY
    // Measure controls at the end of the scroll interval, not at the first
    // wheel event. A reversed scroll then follows the very same curve.
    land(flying ? rect.top+rect.height*.86-edge : 0)
    departure=previous===1 ? from-dockY : 0
  }
  const distance=document.documentElement.scrollHeight-innerHeight
  progress.value=Math.min(1,Math.max(0,scrollY/Math.max(1,distance)))
  if(flying){
    fly(rect,edge)
    return
  }
  if(!motion.matches&&Math.abs(delta)>1){
    direction.value=Math.sign(delta)
    ahead=Math.max(ahead,Math.abs(delta))
    button.value!.style.setProperty('--lag',Math.min(25,Math.max(-25,-delta*.22))+'px')
  }
  wake()
  clearTimeout(settle)
  settle=setTimeout(()=>{
    direction.value=0
    button.value?.style.setProperty('--lag','0px')
    if(ahead>135)feel('tired',1200)
    ahead=0
    if(gear.value!=='mail')outfit()
    if(!hover.value&&!focused.value)land()
    clearTimeout(perchTimer)
    perchTimer=setTimeout(perch,3200)
  },180)
}
function schedule(){ if(!frame)frame=requestAnimationFrame(update) }
function down(e:PointerEvent){
  if(e.button!==0||!e.isPrimary)return
  const el=button.value!
  focused.value=false
  stopFlight()
  vx=vy=0;pointerTime=e.timeStamp
  bounds()
  const r=el.getBoundingClientRect()
  moved=false
  hold={id:e.pointerId,x:e.clientX,y:e.clientY,dx:e.clientX-r.x,dy:e.clientY-r.y}
  el.setPointerCapture(e.pointerId)
  wake()
}
function drag(e:PointerEvent){
  if(!hold||e.pointerId!==hold.id)return
  if(!moved&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)<5)return
  moved=dragging.value=true
  const x=Math.min(maxX,Math.max(minX,e.clientX-hold.dx))
  const y=Math.min(maxY,Math.max(minY,e.clientY-hold.dy))
  const dt=Math.max(12,e.timeStamp-pointerTime)/1000
  vx=Math.min(2200,Math.max(-2200,(x-dockX)/dt))
  vy=Math.min(2200,Math.max(-2200,(y-dockY)/dt))
  pointerTime=e.timeStamp
  left.value=x+size/2<innerWidth/2
  preferred=(y-minY)/Math.max(1,maxY-minY)
  place(x,y)
}
function release(e:PointerEvent){
  if(hold?.id!==e.pointerId)return
  hold=undefined
  dragging.value=false
  if(moved&&!motion.matches && e.type==='pointerup'){
    focused.value=false
    peeking.value=e.clientX<18||e.clientX>innerWidth-18
    if(!peeking.value && e.timeStamp-pointerTime<90 && Math.hypot(vx,vy)>740){toss();return}
  }
  if(moved)land()
}
function dock(side:boolean){
  stopFlight()
  peeking.value=false
  left.value=side
  land()
  wake()
}
function home(e:MouseEvent){
  if(e.detail && moved){moved=false;return}
  stopFlight()
  const target=props.anchor.querySelector<HTMLButtonElement>('.object:not(:disabled)') || document.querySelector<HTMLAnchorElement>('.wordmark')
  target?.focus({preventScroll:true})
  window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})
}
onMounted(()=>{
  header=document.querySelector('.site-header')
  motion=matchMedia('(prefers-reduced-motion: reduce)')
  resize=new ResizeObserver(schedule)
  resize.observe(props.anchor);resize.observe(document.body)
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  motion.addEventListener('change',schedule)
  schedule()
})
onBeforeUnmount(()=>{
  stopFlight()
  clearTimeout(moodTimer);clearTimeout(costumeTimer)
  resize.disconnect()
  window.removeEventListener('scroll',schedule)
  window.removeEventListener('resize',schedule)
  motion.removeEventListener('change',schedule)
  props.anchor.removeAttribute('data-flying')
  props.anchor.removeAttribute('data-docked')
  cancelAnimationFrame(frame)
  clearTimeout(settle);clearTimeout(rest)
})
</script>

<template>
  <Teleport to="#teleports">
    <button ref="button" type="button" class="companion" aria-label="返回顶部" title="返回顶部"
      aria-keyshortcuts="ArrowLeft ArrowRight" :class="{active,landing,dragging,left,pixel,coasting,sitting,peek:peeking&&!dragging&&!hover&&!focused,thrust:direction!==0}"
      :inert="!active" @click="home" @keydown.left.prevent="dock(true)" @keydown.right.prevent="dock(false)"
      @pointerdown="down" @pointermove="drag" @pointerup="release" @lostpointercapture="release" @pointercancel="release"
      @pointerenter="hover=$event.pointerType==='mouse';wake()" @pointerleave="hover=false"
      @focus="focused=button?.matches(':focus-visible')??false;wake()" @blur="focused=false" @contextmenu.prevent>
      <span class="flight" aria-hidden="true">
        <i class="jet first"/><i class="jet second"/>
        <canvas ref="canvas" width="224" height="190"/>
        <PetGear v-if="gear!=='plain'||peeking" :skin="gear" :grab="peeking"/>
        <svg viewBox="0 0 100 18" class="altimeter">
          <path d="M11 5 17 10H83L89 5" fill="none" stroke="var(--muted)" stroke-width="2"/>
          <path d="M17 10H83" stroke="var(--red)" stroke-width="5" pathLength="100" :stroke-dasharray="(progress*100)+' 100'"/>
          <rect :x="14+progress*66" y="7" width="6" height="6" fill="var(--ink)"/>
        </svg>
      </span>
    </button>
  </Teleport>
</template>

<style scoped>
.companion { --size:78px; position:fixed; z-index:15; top:0; left:0; width:var(--size); height:var(--size); padding:0 0 env(safe-area-inset-bottom,0px); transform:translate3d(var(--x,100vw),var(--y,100vh),0); touch-action:none; user-select:none; -webkit-touch-callout:none; border:0; background:none; visibility:hidden; border-radius:12px; }
.companion.active { visibility:visible; }
.companion.landing { visibility:visible; pointer-events:none; opacity:var(--blend); }
.flight { position:absolute; inset:0; pointer-events:none; transform-origin:50% 37.5%; }
.landing .flight { transform:var(--arrival); }
canvas { position:absolute; left:-20%; top:-22%; width:140%; max-width:none; height:auto; filter:drop-shadow(0 5px 4px #23170e40); }
.pixel canvas { image-rendering:pixelated; }
.jet { position:absolute; bottom:14%; width:10%; height:19%; background:#ff572b; box-shadow:inset 0 5px #ffd16f; clip-path:polygon(0 0,100% 0,100% 65%,70% 65%,70% 100%,30% 100%,30% 70%,0 70%); transform-origin:top; }
.first {left:25%}.second {right:25%}
.altimeter { position:absolute; width:100%; bottom:-6%; left:0; filter:drop-shadow(0 1px 1px var(--bg)); }
.dragging { cursor:grabbing; }
.sitting .jet,.sitting .altimeter {opacity:0}
  .active.peek .flight {translate:64% 0}
  .active.peek.left .flight {translate:-64% 0}
.active.peek .altimeter,.active.peek .jet {opacity:0}
@media(max-width:767px){ .companion {--size:56px} }
@media(prefers-reduced-motion:no-preference){
  .companion.active:not(.dragging,.coasting) { transition:transform .38s cubic-bezier(.16,1,.3,1); }
  .active .flight {transition:translate .32s ease-out}
  .active.thrust .flight {translate:0 var(--lag,0)}
  .active.thrust .jet {height:28%;bottom:6%}
  .active.coasting .flight {animation:tumble .7s ease-out both}
  .active.sitting canvas {animation:none;transform:translateY(12%)}
  .active canvas { animation:hovering 3.6s ease-in-out infinite; }
  .active .jet { animation:flicker .58s steps(3) 4; }
  .active:is(.dragging,.thrust,:hover) .jet { animation:flicker .24s steps(3) infinite; }
  .active:is(.dragging,.thrust) canvas { animation:none; transform:translateY(-4%); }
  .companion:active canvas { scale:.93; }
}
@keyframes tumble { 30%{rotate:27deg} 68%{rotate:-16deg} 100%{rotate:0deg} }
@keyframes hovering { 50% { transform:translateY(-4%) } }
@keyframes flicker { 0%,100% { transform:scaleY(.75) } 50% { transform:scaleY(1.24); background:#ff9f2c; } }
</style>
