<script setup lang="ts">
import { site } from '../../content/site'
import { calendarYears, timeline, towerHeight } from '#shared/city'
import { saveCity } from '../utils/exportCity'
import type { Activity } from '../../shared/types'
const props=defineProps<{ events:Map<string,Activity[]> }>()
const last=timeline.length-1
const index=ref(last)
const playing=ref(false), speed=ref(90), night=ref(false)
const exporting=ref(false), failed=ref(false)
const frame=computed(()=>timeline[index.value]!)
const current=computed(()=>calendarYears.find(y=>y.year===frame.value.year)!)
const selected=ref<number>()
const hovered=ref<number>()
const focus=computed(()=>current.value.days[hovered.value ?? selected.value ?? -1])
const chosen=computed(()=>current.value.days[selected.value??-1]?.date||'')
const events=computed(()=>props.events.get(chosen.value) || [])
const scene=ref<SVGSVGElement>()
const angle=ref(.62), zoom=ref(1)
const contacts=new Map<number,{x:number;y:number}>()
let distance=0,travel=0, animation=0
const dayColors=['#b8b9b2','#eb9871','#f17545','#e64329','#ba271b','#841b18']
const nightColors=['#344255','#435576','#49537e','#514c78','#624765','#713939']
const colors=computed(()=>night.value?nightColors:dayColors)
const year=computed({
  get:()=>frame.value.year,
  set:(value:string)=>seek(calendarYears.find(y=>y.year===value)!.last)
})
const landmarks=computed(()=>current.value.days.filter(t=>t.landmark && t.day<=frame.value.day))
const latest=computed(()=>focus.value?.landmark || landmarks.value.at(-1)?.landmark)
function pause(){
  playing.value=false
  cancelAnimationFrame(animation)
}
function play(){
  if(playing.value){ pause();return }
  if(index.value===last)index.value=0
  selected.value=hovered.value=undefined
  playing.value=true
  let time=performance.now(), progress=index.value
  function next(now:number){
    progress+=Math.min(100,now-time)*speed.value/1000
    time=now
    index.value=Math.min(last,Math.floor(progress))
    if(index.value===last)pause()
    else animation=requestAnimationFrame(next)
  }
  animation=requestAnimationFrame(next)
}
function seek(n:number){
  pause()
  hovered.value=selected.value=undefined
  index.value=Math.max(0,Math.min(last,n))
}
function reset(){ zoom.value=1; angle.value=.62; seek(current.value.last) }
function mark(id:number){ pause(); hovered.value=undefined; selected.value=id }
function step(delta:number){mark(Math.min(frame.value.day,Math.max(0,(selected.value??0)+delta)))}
function scale(factor:number){ zoom.value=Math.max(.72,Math.min(2.8,zoom.value*factor)) }
async function wallpaper(){
  pause()
  exporting.value=true
  failed.value=false
  try { await saveCity(scene.value!,frame.value.date,night.value) }
  catch { failed.value=true }
  finally { exporting.value=false }
}
function visibility(){ if(document.hidden)pause() }
onMounted(()=>document.addEventListener('visibilitychange',visibility))
onBeforeUnmount(()=>{ pause(); document.removeEventListener('visibilitychange',visibility) })
const towers=computed(()=>{
  const cos=Math.cos(angle.value),sin=Math.sin(angle.value)
  const rows=Math.ceil(current.value.days.length/19)
  return current.value.days.map(({count,day:id,landmark})=>{
    const x=id%19-9,z=Math.floor(id/19)-(rows-1)/2
    const u=x*cos-z*sin,depth=x*sin+z*cos
    const height=towerHeight(count)
    const tone=count ? Math.min(5,Math.ceil(Math.log2(count+1))) : 0
    return {id,depth,x:u*22,y:depth*10,h:landmark?Math.max(72,height+20):height,tone,landmark}
  }).sort((a,b)=>a.depth-b.depth)
})
const shape=computed(()=>{
  const c=Math.cos(angle.value),s=Math.sin(angle.value)
  const p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>[(x!*c-z!*s)*9.7,(x!*s+z!*c)*4.45])
  const front=p.reduce((best,v,i)=>v[1]!>p[best]![1]! ? i:best,0)
  const top=p.map(v=>v.join(',')).join(' ')
  const sides=[p[(front+1)%4]!,p[(front+3)%4]!].sort((a,b)=>a[0]!-b[0]!)
  return {top,front:p[front]!,sides}
})
function wall(i:number,h:number){
  const [x,y]=shape.value.sides[i]!, [a,b]=shape.value.front
  return 'M'+x+','+y+'L'+a+','+b+'v'+(-h)+'L'+x+','+(y!-h)+'Z'
}
const transform=computed(()=>{
  const pivot=towers.value.find(t=>t.id===selected.value)
  const k=zoom.value
  return 'translate('+ (340-(pivot?.x||0)*(k-1))+' '+ (203-(pivot?.y||0)*(k-1))+') scale('+k+')'
})
function separation(){
  const [a,b]=[...contacts.values()]
  return a && b ? Math.hypot(a.x-b.x,a.y-b.y) : 0
}
function down(e:PointerEvent){
  if(e.button!==0)return
  travel=contacts.size?10:0
  contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
  distance=separation()
  scene.value?.setPointerCapture(e.pointerId)
}
function move(e:PointerEvent){
  const old=contacts.get(e.pointerId)
  if(!old)return
  const dx=e.clientX-old.x
  travel+=Math.abs(dx)
  contacts.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(contacts.size>1){
    const next=separation()
    if(distance)scale(next/distance)
    distance=next
  } else if(travel>4) { angle.value+=dx*.009; hovered.value=undefined }
}
function up(e:PointerEvent){
  if(!contacts.delete(e.pointerId))return
  if(e.type==='pointerup' && travel<=4){
    const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-day]')
    if(target) {
      const id=Number(target.getAttribute('data-day'))
      if(id<=frame.value.day) mark(id)
    }
  }
  hovered.value=undefined
}
</script>
<template>
  <div class="city">
    <div class="city-tools">
      <select v-model="year" aria-label="贡献年份"><option v-for="y in [...calendarYears].reverse()" :key="y.year">{{y.year}}</option></select>
      <strong>{{frame.sum.toLocaleString('en-US')}} 次贡献</strong>
      <button class="icon-button" title="旋转城市" aria-label="旋转城市" @click="angle+=Math.PI/4"><AppIcon name="refresh" :size="17"/></button>
      <button class="icon-button" aria-label="缩小" @click="scale(.8)">−</button>
      <button class="icon-button" aria-label="放大" @click="scale(1.25)">+</button>
      <button class="icon-button" title="复位" aria-label="复位" @click="reset"><AppIcon name="rewind" :size="17"/></button>
    </div>
    <div class="diorama" :class="{night,playing}">
      <svg ref="scene" class="skyline" viewBox="0 0 680 360" tabindex="0" role="slider" aria-label="逐日贡献"
        :aria-valuemin="1" :aria-valuemax="frame.day+1" :aria-valuenow="(focus?.day??0)+1" :aria-valuetext="(focus||frame).date+'，'+(focus||frame).count+' 次贡献'"
        @pointerdown="down" @pointermove="move" @pointerup="up" @pointercancel="up" @pointerleave="hovered=undefined"
        @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)" @keydown.up.prevent="step(-19)" @keydown.down.prevent="step(19)"
        @keydown.home.prevent="step(-366)" @keydown.end.prevent="step(366)" @keydown.esc="reset">
        <defs>
          <pattern id="city-lights" patternUnits="userSpaceOnUse" width="9" height="12">
            <path fill="#ffbe63" d="M1 2h2v2H1zM6 2h2v2H6zM1 8h2v2H1z"/>
          </pattern>
        </defs>
        <g :transform="transform">
          <g v-for="t in towers" :key="t.id" :data-day="t.id" :transform="'translate('+t.x+' '+t.y+')'"
            @pointerenter="!playing && !contacts.size && t.id<=frame.day && (hovered=t.id)">
            <polygon v-if="t.id>frame.day" :points="shape.top" :fill="night?'#263545':'#e0dfd9'"/>
            <g v-else class="built" :fill="t.id===focus?.day?'#0c928c':t.landmark?'#177d80':colors[t.tone]">
              <path :d="wall(0,t.h)" />
              <path :d="wall(1,t.h)"/>
              <path :d="wall(1,t.h)" fill="#000" opacity=".29"/>
              <path v-if="night && t.h>5" :d="wall(t.id%2,t.h)" fill="url(#city-lights)"/>
              <polygon :points="shape.top" :transform="'translate(0 '+(-t.h)+')'" :stroke="t.id===focus?.day?'#2ed6c7':'none'"/>
              <polygon :points="shape.top" :transform="'translate(0 '+(-t.h)+')'" fill="white" opacity=".22"/>
              <g v-if="t.landmark" :transform="'translate(0 '+(-t.h)+')'">
                <path d="M0 0V-12" stroke="#34787b" stroke-width="2"/>
                <rect x="-14" y="-29" width="28" height="19" rx="3" fill="#103e43" stroke="#57e2c2"/>
                <text y="-15" text-anchor="middle" font-family="monospace" font-weight="bold" font-size="12" fill="white">{{ t.landmark.mark }}</text>
              </g>
            </g>
          </g>
        </g>
      </svg>
      <div class="lighting">
        <button class="icon-button" :aria-label="night?'切换白天':'切换夜景'" :aria-pressed="night" @click="night=!night"><AppIcon :name="night?'sun':'moon'" :size="18"/></button>
        <button class="icon-button" aria-label="下载 4K 壁纸" title="下载 4K 壁纸" :disabled="exporting" @click="wallpaper"><AppIcon name="download" :size="18"/></button>
      </div>
    </div>
    <p v-if="failed" role="alert">壁纸生成失败，请重试。</p>
    <div class="transport">
      <button class="icon-button" :aria-label="playing?'暂停回放':'播放贡献历史'" @click="play"><AppIcon :name="playing?'pause':'play'" solid/></button>
      <button class="icon-button" aria-label="从 2017 年开始" title="从 2017 年开始" @click="seek(0)"><AppIcon name="rewind" :size="16"/></button>
      <input type="range" min="0" :max="last" :value="index" aria-label="历史日期" :aria-valuetext="frame.date" @input="seek(Number(($event.target as HTMLInputElement).value))"/>
      <select v-model.number="speed" aria-label="回放速度"><option :value="18">0.2×</option><option :value="90">1×</option><option :value="270">3×</option></select>
    </div>
    <div class="city-caption">
      <span>{{(focus||frame).date}} · {{(focus||frame).count}} 次贡献</span>
      <a v-if="chosen" :href="site.github+'?tab=overview&from='+chosen+'&to='+chosen+'#contribution-activity'" target="_blank" rel="noopener noreferrer" class="text-link">当天的 GitHub 动态 <AppIcon name="external" :size="15" /></a>
      <a v-else-if="latest" :href="latest.url" class="text-link" target="_blank" rel="noopener">{{ latest.mark }} · {{latest.title}} <AppIcon name="external" :size="15"/></a>
    </div>
    <ol v-if="events.length" class="city-events">
      <li v-for="event in events" :key="event.id"><a :href="event.url" target="_blank" rel="noopener noreferrer">{{ event.title }} <strong>{{ event.repo }}</strong> {{ event.detail }}</a></li>
    </ol>
  </div>
</template>
<style scoped>
.city { min-width:0; }
.city-tools,.city-caption { display:flex; align-items:center; gap:6px; }
.city-tools select { font:600 16px var(--font-mono); background:var(--surface); padding:8px; border-radius:6px; }
.city-tools strong { font-weight:550; margin:0 auto 0 6px; }
.skyline { display:block; width:100%; overflow:hidden; cursor:grab; touch-action:pan-y; user-select:none; margin-block:12px; }
.skyline:active { cursor:grabbing; }
.city-caption { flex-wrap:wrap; justify-content:space-between; color:var(--muted); font:13px var(--font-mono); min-height:32px; }
.city-caption a { font-size:12px; color:var(--ink); }
.city-events a { display:block; border-top:1px solid var(--line); padding-block:12px; font-size:13px; overflow-wrap:anywhere; }
.city-events a:hover { color:var(--accent); }
@media(max-width:767px) {
  .city { margin-top:22px; }
  .city-tools { gap:1px; font-size:12px; }
  .city-tools .icon-button { width:32px; }
  .city-caption { font-size:11px; }
}
.diorama { position:relative; border-radius:12px; background:var(--surface-2); margin-top:14px; transition:background .45s; }
.diorama.night { background:#101924; color:#ffe8b7; }
.lighting { position:absolute; top:5px; right:5px; display:flex; }
.night .icon-button:hover { background:#21354a; }
.transport { display:flex; align-items:center; gap:6px; }
.transport input { flex:1; min-width:50px; cursor:pointer; height:40px; }
.transport select { background:var(--surface); font:13px var(--font-mono); padding:6px; border-radius:4px; }
.city-caption { margin:6px 0 12px; }
.playing .built { animation:rise .24s ease-out; }
@keyframes rise { from{ transform:scaleY(.05) } }
@media(max-width:600px){ .diorama {padding-top:23px;} }
</style>
