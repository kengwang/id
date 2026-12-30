<script setup lang="ts">
import { earliestVisibleRepo, milestones } from '../../content/milestones'
import history from '../../content/contributions.json'
const emit=defineEmits<{close:[]}>()
const pet=usePetEvent()
const levels=Object.entries(history).reverse().map(([year,days])=>({
  year, entries:milestones.filter(item=>item.date.startsWith(year)), total:days.reduce((a,b)=>a+b,0),
}))
const shaft=ref<HTMLElement>()
const palette=['#613523','#573426','#53302a','#462c2a','#412b32','#372c38','#303040','#242d3c','#1d2533','#171d28']
function rock(i:number,row:number){
  const start=row*77
  return Array.from({length:80},(_,x)=>{
    const hash=Math.abs(Math.sin((i+1)*935+x*521.2+start*376))
    return 'M'+x+' '+Math.floor(hash*3)+'h1v14h-1Z'
  }).join('')
}
onMounted(()=>{pet.show('dig');shaft.value?.focus({preventScroll:true});shaft.value?.scrollIntoView({block:'start'})})
onBeforeUnmount(()=>{if(pet.cue.value.name==='dig')pet.show('plain')})
</script>
<template>
  <section id="underground" ref="shaft" aria-labelledby="underground-title" tabindex="-1">
    <header class="shell"><h2 id="underground-title">地下开发史</h2><button @click="emit('close')">回到地面 <AppIcon name="close" :size="17"/></button></header>
    <div class="mine">
      <div class="lift"><div class="cab"><PetReaction class="passenger" skin="miner"/></div></div>
      <article v-for="(layer,i) in levels" :key="layer.year" :style="{background:palette[i]}">
        <svg class="rock" viewBox="0 0 80 14" preserveAspectRatio="none" aria-hidden="true">
          <path :d="rock(i,1)" :fill="palette[i]"/>
          <g v-for="r in 42" :key="r" :transform="'translate('+((r*39+i*7)%80)+' '+((r*r+7*i+r*13)%12+2)+')'">
            <path d="M0 0h.85v.7H0Z" :fill="r%5 ? '#0002':'#ffd49824'"/>
          </g>
        </svg>
        <div class="stratum shell">
          <div class="date"><h3>{{layer.year}}</h3>
            <a :href="'https://github.com/kengwang?tab=overview&from='+layer.year+'-01-01&to='+layer.year+'-12-31'" target="_blank" rel="noopener">{{layer.total.toLocaleString('en-US')}} 次贡献 <AppIcon name="external" :size="13"/></a>
          </div>
          <div class="artifacts">
            <a v-for="m in layer.entries" :key="m.url" :href="m.url" rel="noopener" target="_blank">
              <time :datetime="m.date">{{m.date.slice(5).replace('-','/')}}</time>
              <AppIcon :name="m.kind==='发行'?'download':m.kind==='项目'?'code':m.kind==='博客'?'book':'branch'" :size="18"/>
              <span><span class="sr-only">{{m.kind}}</span>{{m.title}}</span><AppIcon name="external" :size="16"/>
            </a>
          </div>
        </div>
      </article>
    </div>
    <div class="floor">
      <a :href="earliestVisibleRepo.url" target="_blank" rel="noopener">
        最早可见的公开仓库 · {{earliestVisibleRepo.title}} <AppIcon name="external" :size="16"/>
      </a>
      <button class="return" @click="emit('close')">回到地面 ↑</button>
    </div>
  </section>
</template>
<style scoped>
section { background:#161c26; color:#fff4df; position:relative; isolation:isolate; outline:none; animation:enter .5s ease-out; }
@keyframes enter { from{clip-path:inset(0 0 100%)} to{clip-path:inset(0)} }
header,header button,.date a,.artifacts a { display:flex; align-items:center; gap:10px; }
header { justify-content:space-between; padding-block:40px 70px; }
h2 { font-size:clamp(23px,3vw,38px); }
header button,.return { min-height:44px; color:#ffc891; font-weight:600; }
.mine { position:relative; }
.lift { position:absolute; inset:0 auto 0 max(calc((100% - 1200px)/2 + 16px),5%); width:50px; border-inline:4px solid #141518; background:repeating-linear-gradient(#342f31 0 4px,#161416 4px 22px); z-index:1; }
.cab { position:sticky; top:40vh; background:#ffd791; border:4px solid #ff8447; color:#231910; margin-inline:-10px; padding:11px 5px; box-shadow:0 8px 18px #100b0980; }
.passenger { width:100%; }
article { position:relative; }
.rock { position:absolute; width:100%; height:calc(100% + 46px); top:-46px; pointer-events:none; }
.stratum { position:relative; display:grid; grid-template-columns:34% 1fr; gap:22px; padding:52px 6% 88px 13%; align-items:center; min-height:260px; }
h3 { font-size:clamp(36px,5vw,70px); line-height:1; }
.date a { margin-top:16px; color:#ffdab3; font-size:13px; }
.artifacts a { padding-block:13px; font-weight:550; border-bottom:1px solid #fff2; }
.artifacts a:hover,.date a:hover { color:#ffb360; }
.artifacts svg { flex:none; color:#ffbe83; }
.artifacts svg:last-child { margin-left:auto; }
time { color:#ffdab3; font:12px var(--font-mono); margin-right:5px; }
.return { display:block; margin:auto; padding:32px; }
.floor { padding:32px 10px 0; text-align:center; font-size:14px; }
.floor a { display:inline-flex; gap:6px; align-items:center; }
@media(max-width:767px){
  .lift { width:29px; left:6%; }
  .cab { padding:3px; }
  .stratum { grid-template-columns:1fr; padding:30px 0 70px 16%; }
  .date { display:flex; gap:12px; align-items:center; }
  .date a { margin:0; font-size:11px; }
  .artifacts a { font-size:13px; gap:6px; }
}
</style>
