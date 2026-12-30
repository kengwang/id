import {usePersonality,type Zone} from './usePersonality'
import { createPortrait } from '../utils/voxel'
import type { Cursor, createGL } from '../utils/portraitGL'
import type { FaceMode } from '../utils/visor'

export function usePortrait(pixel: () => boolean, broken:()=>boolean, recovery:boolean) {
  const frame = ref<HTMLDivElement>()
  const canvas = ref<HTMLCanvasElement>()
  const gpuCanvas = ref<HTMLCanvasElement>()
  const ready = ref(false), enhanced = ref(false)
  const powered = recovery ? ref(true) : useState('portrait-powered',()=>true)
  const expanded = ref(false), debug = ref(false), pinned = ref(false)
  const shift = ref(false), fingers = ref(false)
  const rear=ref(false), panel=ref(false), boot=ref(''), dizzy=ref(false), curious=ref(false)
  const offline=ref(false), dark=ref(false)
  let light=0, fault=recovery?1:0, idle=0
  let themeObserver:MutationObserver
  let bootTimer:ReturnType<typeof setTimeout>
  const scanning = computed(() => powered.value && !recovery && !panel.value && enhanced.value && !debug.value && (pinned.value || shift.value || fingers.value))
  const lens = ref({x:.5, y:.5})
  const metrics = ref(''), info = ref('')
  const {cue}=usePetEvent()
  const copied = useState('last-copy', () => 0)
  const pet=usePersonality(request)
  const {gesture,effect,current:face,lifted}=pet
  let zone:Zone='shell',lastHit=0
  let previousFinger:Cursor|undefined
  let fingerDir=0
  let carryTimer:ReturnType<typeof setTimeout>
  const start = .57
  let yaw = start, pitch = .36, spread = 0
  let target = start, elevation = .36, turn = start
  let gpu: ReturnType<typeof createGL>
  let paint: ReturnType<typeof createPortrait> | undefined
  let animation = 0, time = 0, frames = 0, sample = 0
  let drag: { x:number; y:number; id:number; yaw:number } | undefined
  let moved = false, visible = false, reduced = false
  let cursor:Cursor|undefined, lastMove = 0
  let observer:IntersectionObserver, media:MediaQueryList
  const touches = new Map<number,Cursor>()
  let lastInput = 0, lastTap = 0, taps = 0, logoTaps = 0, lastLogo = 0
  let mood:FaceMode = 'prompt', until = 0
  let idleTimer:ReturnType<typeof setInterval>
  let lastFace:FaceMode = 'prompt'

  function network(){
    offline.value=!navigator.onLine
    if(!powered.value)return
    if(!offline.value)react('awake',1050)
    request()
  }
  function lighting(){
    const was=dark.value
    dark.value=getComputedStyle(document.documentElement).colorScheme==='dark'
    if(!powered.value)return
    if(visible&&was!==dark.value&&!reduced)pet.react(dark.value?'squint':'winkR',850,'shield')
    request()
  }
  function service(open:boolean){
    if(!powered.value)return
    cancel()
    clearTimeout(bootTimer)
    boot.value=''
    panel.value=open
    pinned.value=false
    expanded.value=false
    const angle=open?Math.PI:start
    turn=target=angle+Math.round((yaw-angle)/(Math.PI*2))*Math.PI*2
    elevation=open?0:.36
    wake()
    request()
  }
  function setPower(on:boolean){
    if(recovery || powered.value===on || boot.value)return
    const focus=frame.value?.contains(document.activeElement)
    if(!on)service(false)
    powered.value=on
    until=0
    lastInput=performance.now()
    if(on&&!reduced)pet.react('awake',1400,'wave')
    request()
    if(focus)nextTick(()=>frame.value?.querySelector<HTMLButtonElement>(on?'.object':'.power-on')?.focus({preventScroll:true}))
  }
  function reboot(){
    if(reduced){ service(false); return }
    const stages=['OFF','CPU  OK','RAM  OK','READY']
    function next(){
      boot.value=stages.shift()||''
      if(boot.value)bootTimer=setTimeout(next,520)
      else { service(false); react('awake',850) }
    }
    next()
  }
  function expression(now:number):FaceMode {
    if(!powered.value)return 'off'
    if (recovery) return broken()?'lost':'check'
    if (offline.value) return 'offline'
    if (panel.value) return 'off'
    if (!reduced && now < until) return mood
    if(cue.value.until>Date.now() && !reduced){
      if(cue.value.name==='loading')return 'busy'
      if(cue.value.name==='thinking')return 'think'
    }
    if (Date.now()-copied.value < 4000) return 'check'
    if (cursor && !reduced && !scanning.value && !debug.value && !drag) {
      if (Math.hypot(cursor.x-.39,cursor.y-.57)<.13) return 'near'
      return cursor.x < .43 ? 'left' : 'right'
    }
    const h = new Date().getHours()
    if (h<5 || h===23) return 'night'
    return !reduced && now%4000 > 3500 ? 'blink' : 'prompt'
  }
  function react(face:FaceMode,duration:number) {
    if (reduced) return
    mood = face
    until = performance.now()+duration
    request()
  }
  function wake() {
    const now = performance.now()
    if (now-lastInput > 90000) react('awake',950)
    lastInput = now
  }
  function tick(now:number) {
    animation=0
    if (!visible || document.hidden || !paint) return
    const dt = Math.max(.001,Math.min(.06,(now-time)/1000))
    time=now
    const amount = reduced ? 1 : 1 - Math.exp(-dt/(drag ? .045 : .135))
    yaw+=(target-yaw)*amount
    const tilt=!reduced && pet.friendly() && zone==='hair' && !drag && !scanning.value && !debug.value ? .09 : 0
    pitch+=(elevation-tilt-pitch)*amount
    const dest = Number(expanded.value)
    spread+=(dest-spread)*amount
    rear.value = powered.value && !recovery && !expanded.value && !scanning.value && !debug.value && Math.cos(yaw)<-.79
    if(rear.value && frame.value){
      const s=Math.sin(yaw), c=Math.cos(yaw), t=Math.sin(pitch)
      const style=frame.value.style
      style.setProperty('--rear-x',50+s*17.5+'%')
      style.setProperty('--rear-y',50-t*c*20.6+'%')
      style.setProperty('--rear-matrix','matrix('+[-c,-s*t,0,Math.cos(pitch),0,0].join(',')+')')
    }
    dizzy.value = !recovery && !reduced && mood==='dizzy' && now<until && !panel.value
    const disabled=!powered.value||reduced||recovery||panel.value||debug.value||scanning.value||offline.value
      ||rear.value||!!frame.value?.hasAttribute('data-flying')
    const motion=pet.step(now,dt,now-lastInput,disabled || (dizzy.value&&!lifted.value),drag?undefined:cursor)
    curious.value=motion.move==='tinker'
    idle+=(Number(curious.value)-idle)*amount
    const illuminated=powered.value && ((dark.value && !boot.value) || (recovery && broken() && !reduced && now%1800<400))
    light+=(Number(illuminated)-light)*amount
    fault+=(Number(broken())-fault)*amount
    lastFace = motion.face ?? expression(now)
    face.value=lastFace
    let active = false
    if (gpu) {
      const scan = scanning.value ? {...lens.value,vx:0,vy:0} : undefined
      const result = gpu.draw({light,fault,idle,yaw,pitch,spread,mode:lastFace,dt,time:now/1000,debug:debug.value,reduced,scan,pointer:drag ? undefined : cursor,
        action:recovery&&broken()&&now-lastInput<3400?'repair':drag&&moved&&!lifted.value?'turn':motion.move,blink:motion.blink,lift:motion.lift})
      active = result.active
      if (debug.value) {
        frames++
        if (now-sample>=400 || !metrics.value) {
          const fps = !reduced && now-sample>=400 ? Math.round(frames*1000/(now-sample)) : '–'
          metrics.value = result.count + ' voxels · ' + result.calls + ' draws · ' + fps + ' FPS'
          info.value = gpu.details()
          frames=0; sample=now
        }
      }
    } else paint(yaw,pitch,spread,lastFace)
    if (cursor) {
      cursor.vx *= Math.exp(-dt*14)
      cursor.vy *= Math.exp(-dt*14)
    }
    const moving = Math.abs(light-Number(illuminated))+Math.abs(idle-Number(curious.value))+Math.abs(fault-Number(broken()))+Math.abs(target-yaw)+Math.abs(elevation-tilt-pitch)+Math.abs(dest-spread)>.001
    if (!reduced && (moving || active || motion.active || curious.value || debug.value || scanning.value)) animation=requestAnimationFrame(tick)
  }
  function request() {
    if (animation || !visible || document.hidden) return
    time = performance.now()-16
    animation = requestAnimationFrame(tick)
  }
  function leave() {
    if (drag) return
    cursor = undefined
    zone='shell'
    pet.resetLook()
    target=turn; elevation=.36
    request()
  }
  function point(e:PointerEvent) {
    const rect = frame.value!.getBoundingClientRect()
    const x = (e.clientX-rect.x)/rect.width, y = (e.clientY-rect.y)/rect.height
    const scale = Math.min(42,600/Math.max(8,e.timeStamp-lastMove))
    const velocity = (d:number) => Math.min(3,Math.max(-3,d*scale))
    lastMove=e.timeStamp
    return { x,y,vx:cursor ? velocity(x-cursor.x) : 0, vy:cursor ? velocity(y-cursor.y) : 0 }
  }
  function focusLens(p:Cursor) {
    const pair = [...touches.values()]
    lens.value = pair.length>1 ? { x:(pair[0]!.x+pair[1]!.x)/2, y:(pair[0]!.y+pair[1]!.y)/2 } : {x:p.x,y:p.y}
    request()
  }
  function down(e:PointerEvent) {
    if (!powered.value || recovery || panel.value || e.button!==0) return
    wake()
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture(e.pointerId)
    const p = point(e)
    if (e.pointerType==='touch') touches.set(e.pointerId,p)
    if (touches.size>1) {
      clearTimeout(carryTimer)
      pet.release();moved=true; fingers.value=true
      focusLens(p)
      return
    }
    if (!e.isPrimary) return
    moved=false
    drag = { x:e.clientX, y:e.clientY, id:e.pointerId, yaw }
    if (scanning.value) { moved=true; focusLens(p); return }
    if (debug.value) return
    zone=gpu&&!expanded.value&&!rear.value?gpu.zone(p.x,p.y):'shell'
    previousFinger=p
    fingerDir=0
    if(pet.settling()&&zone==='shell'&&Math.abs(p.x-.4)<.2&&Math.abs(p.y-.57)<.14)
      zone=p.x<.4?'left':'right'
    if(zone==='hair'&&!reduced)carryTimer=setTimeout(()=>{
      if(drag&&!moved&&!scanning.value){moved=true;pet.carry(0,1.2)}
    },310)
  }
  function move(e:PointerEvent) {
    if (!powered.value || recovery || panel.value || !frame.value) return
    wake()
    const p = point(e)
    if (touches.has(e.pointerId)) touches.set(e.pointerId,p)
    if (scanning.value) { focusLens(p); return }
    if (!e.isPrimary || fingers.value) return
    if (drag) {
      const distance = e.clientX-drag.x
      if(lifted.value){
        pet.carry(distance/frame.value.clientWidth*32,1.2+(drag.y-e.clientY)/frame.value.clientHeight*27.2)
        return
      }
      if (Math.hypot(distance,e.clientY-drag.y)>5) {
        moved=true; clearTimeout(carryTimer)
      }
      if (moved) {
        if(zone==='hair' && previousFinger && !reduced && !debug.value && e.pointerType==='touch'){
          const dir=Math.sign(p.x-previousFinger.x)
          if(fingerDir && dir && fingerDir!==dir)pet.react('squint',1250,'heart')
          if(dir)fingerDir=dir
          previousFinger=p
        }
        turn = target = drag.yaw-distance/frame.value.clientWidth*Math.PI*2
        if (Math.abs(target-yaw)>.75) react('dizzy',1300)
      }
    } else if (e.pointerType==='mouse' && !reduced && !debug.value) {
      if(!expanded.value && !rear.value){
        const now=performance.now()
        if(gpu && now-lastHit>55){zone=gpu.zone(p.x,p.y);lastHit=now}
        pet.strokeHair(p,cursor,zone,now)
      }
      cursor=p
      target=turn+(.5-p.x)*.65
      elevation=.36+(.5-p.y)*.42
    }
    request()
  }
  function up(e:PointerEvent) {
    touches.delete(e.pointerId)
    fingers.value=touches.size>1
    if (drag?.id!==e.pointerId) return
    clearTimeout(carryTimer)
    pet.release()
    const tapped=zone
    drag=undefined
    leave()
    if(!moved && e.type==='pointerup' && !debug.value && !scanning.value && !reduced && pet.poke(tapped,e.timeStamp))moved=true
  }
  function nudge(by:number) {
    if (recovery || panel.value) return
    wake()
    turn = by ? turn + by : start + Math.round((yaw-start)/(Math.PI*2))*Math.PI*2
    leave()
  }
  function interact(e:MouseEvent) {
    if (recovery || panel.value) return
    if ((e.detail && moved) || scanning.value) return
    if (debug.value && gpu) {
      const rect = frame.value!.getBoundingClientRect()
      info.value = e.detail ? gpu.select((e.clientX-rect.x)/rect.width,(e.clientY-rect.y)/rect.height) : gpu.select(.5,.5)
      request()
      return
    }
    if (rear.value) { service(true); return }
    taps = e.timeStamp-lastTap < 600 ? taps+1 : 1
    lastTap=e.timeStamp
    if(!reduced)pet.react(taps>=3?'flat':'happy',1150)
  }
  function toggleLayers(){
    expanded.value=!expanded.value
    if(!reduced)pet.react(expanded.value?'hurt':'happy',1150)
  }
  function cancel() {
    pet.clear()
    clearTimeout(carryTimer)
    touches.clear()
    drag=undefined; fingers.value=false; shift.value=false
    leave()
  }
  function inspect() {
    if (!powered.value || !gpu) return
    cancel()
    pinned.value=false
    debug.value=!debug.value
    frames=0; metrics.value=''; info.value=''; sample=performance.now()
    gpu.select(-1,-1)
    request()
  }
  function key(e:KeyboardEvent) {
    if(!powered.value || recovery || document.querySelector('dialog[open]'))return
    if(panel.value){ if(e.key==='Escape')service(false); return }
    if (e.type==='keyup' && e.key==='Shift') { shift.value=false; return }
    if (e.repeat || (e.target as HTMLElement)?.matches?.('input,textarea,select,[contenteditable]')) return
    wake()
    if (e.key==='Shift' && visible) shift.value=true
    if (e.type!=='keydown') return
    if (e.key==='Escape') { if (debug.value) inspect(); pinned.value=false; cancel() }
    if (e.key==='F2' && gpu && visible) { e.preventDefault(); inspect() }
  }
  function wordmark(e:MouseEvent) {
    if (!(e.target as Element).closest('.wordmark')) return
    logoTaps = e.timeStamp-lastLogo<650 ? logoTaps+1 : 1
    lastLogo=e.timeStamp
    if (logoTaps===3 && !panel.value) { inspect(); logoTaps=0 }
  }
  function sync() { reduced=media.matches; cancel() }
  function fallback() {
    gpu?.dispose()
    gpu=undefined
    debug.value=false; pinned.value=false; enhanced.value=false
    cancel()
  }
  function setup() {
    const el=canvas.value!
    const ctx=el.getContext('2d')
    if (!ctx) return
    el.width=pixel() ? 160 : Math.max(900,Math.min(Math.round(frame.value!.clientWidth*2),1440))
    el.height=Math.round(el.width*.85)
    paint=createPortrait(ctx)
    paint(yaw,pitch,spread,lastFace)
    ready.value=true
    gpu?.resize(pixel())
    request()
  }
  async function upgrade() {
    try {
      const {createGL} = await import('../utils/portraitGL')
      if (!gpuCanvas.value) return
      gpu=createGL(gpuCanvas.value)
      if (!gpu) return
      gpu.resize(pixel())
      enhanced.value=true
      request()
    } catch { fallback() }
  }
  function back(){
    if(powered.value && !document.hidden && visible && !recovery && !reduced && !document.querySelector('dialog[open]')){
      wake();pet.react('happy',1500,'wave')
    }
  }
  function touchMove(event:TouchEvent){
    if(lifted.value && event.cancelable)event.preventDefault()
  }
  function visibility() {
    if(!powered.value)return
    cancel()
    if (!document.hidden) { wake(); pet.react('happy',1250,'wave'); request() }
  }
  watch(cue,({name})=>{
    if(!powered.value||!visible||reduced||recovery)return
    wake()
    if(name==='thinking')pet.react('think',1500)
    if(name==='mail')pet.react('happy',1400,'wave')
    request()
  })
  watch(pixel,setup)
  watch(broken,request)
  watch(boot,request)
  watch(expanded,request)
  watch(scanning,on => {
    if (on) {
      clearTimeout(carryTimer);pet.release()
      if (drag) moved=true
      if (cursor) focusLens(cursor)
      else if (!fingers.value) lens.value={x:.5,y:.5}
    }
    request()
  })
  onMounted(() => {
    offline.value=!navigator.onLine
    lighting()
    themeObserver=new MutationObserver(lighting)
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']})
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change',lighting)
    window.addEventListener('offline',network)
    window.addEventListener('online',network)
    media=matchMedia('(prefers-reduced-motion: reduce)')
    reduced=media.matches
    media.addEventListener('change',sync)
    lastInput=performance.now()
    if(!powered.value) lastFace='off'
    if (powered.value && !reduced && !recovery) { yaw=.93; spread=.9 }
    setup()
    let attempted=false
    observer=new IntersectionObserver(([entry]) => {
      visible=!!entry?.isIntersecting
      if (!visible) { cancel(); frames=0; sample=0; return }
      sample=performance.now()
      if (!attempted) {
        attempted=true
        if(powered.value&&!recovery)pet.arrive()
        void upgrade()
      }
      request()
    })
    observer.observe(frame.value!)
    frame.value!.addEventListener('touchmove',touchMove,{passive:false})
    idleTimer=setInterval(() => {
      if (!powered.value || !visible || document.hidden) return
      const now=performance.now()
      if ((!reduced && (pet.due(now,now-lastInput) || broken() || dizzy.value)) ||
          (now-lastInput<11000 && gesture.value==='rest' && lastFace!==expression(now))) request()
    },180)
    window.addEventListener('blur',cancel)
    window.addEventListener('focus',back)
    window.addEventListener('keydown',key)
    window.addEventListener('keyup',key)
    window.addEventListener('click',wordmark)
    document.addEventListener('visibilitychange',visibility)
  })
  onBeforeUnmount(() => {
    cancel()
    clearInterval(idleTimer)
    clearTimeout(bootTimer)
    themeObserver.disconnect()
    matchMedia('(prefers-color-scheme: dark)').removeEventListener('change',lighting)
    window.removeEventListener('offline',network)
    window.removeEventListener('online',network)
    cancelAnimationFrame(animation)
    observer.disconnect()
    frame.value?.removeEventListener('touchmove',touchMove)
    media.removeEventListener('change',sync)
    window.removeEventListener('blur',cancel)
    window.removeEventListener('focus',back)
    window.removeEventListener('keydown',key)
    window.removeEventListener('keyup',key)
    window.removeEventListener('click',wordmark)
    document.removeEventListener('visibilitychange',visibility)
    gpu?.dispose()
  })
  return { powered,setPower,gesture,effect,face,lifted,rear,panel,boot,dizzy,curious,offline,dark,service,reboot,frame,canvas,gpuCanvas,ready,enhanced,expanded,debug,pinned,scanning,lens,metrics,info,
    inspect,down,move,up,leave,interact,toggleLayers,nudge,fallback }
}
