<script setup lang="ts">
import { projects } from '../../content/projects'
const selected = ref(0)
const pet=usePetEvent()
watch(selected,()=>pet.show('thinking'))
const project = computed(() => projects[selected.value]!)
const asset = useAsset()
const imageSrcset = useImageSrcset()
const tabs = ref<HTMLButtonElement[]>([])
const colors = ['#8a5c4a', '#407887', '#566697', '#8c4576', '#ba4c2f']
function navigate(e: KeyboardEvent, index: number) {
  const count = projects.length
  const next = ({ ArrowRight: (index + 1) % count, ArrowLeft: (index + count - 1) % count, Home: 0, End: count - 1 } as Record<string, number>)[e.key]
  if (next == null) return
  e.preventDefault()
  selected.value = next
  tabs.value[next]?.focus()
}
</script>

<template>
  <section class="work shell" aria-labelledby="work-heading">
    <div class="project-nav">
      <h2 id="work-heading" class="sr-only">项目</h2>
      <div class="project-tabs" role="tablist" aria-label="精选项目">
        <button v-for="(item, index) in projects" :id="'project-tab-' + index" :key="item.repo"
          :ref="el => { if (el) tabs[index] = el as HTMLButtonElement }" role="tab"
          :aria-selected="selected === index" :tabindex="selected === index ? 0 : -1"
          aria-controls="project-panel" @click="selected = index" @keydown="navigate($event, index)">
          <AppIcon :name="item.image ? 'file' : 'code'" :size="20" />{{ item.name }}
        </button>
      </div>
      <NuxtLink to="/projects/" class="text-link">全部项目 <AppIcon name="external" :size="18" /></NuxtLink>
    </div>
    <div id="project-panel" role="tabpanel" tabindex="0" :aria-labelledby="'project-tab-' + selected" :style="{ '--tone': colors[selected] }">
      <div :key="project.repo" class="project-story">
        <h3 v-if="project.name === 'EarthQuakeWarning'">Earth<wbr>Quake<wbr>Warning</h3>
        <h3 v-else>{{ project.name }}</h3>
        <p>{{ project.description }}<template v-if="project.role === '主开发者'">担任主开发者。</template></p>
        <span>{{ project.language }}</span>
        <a :href="'https://github.com/' + project.repo" class="text-link" target="_blank" rel="noopener noreferrer"><AppIcon name="github" solid />查看源码 <AppIcon name="external" :size="16" /></a>
      </div>
      <div class="project-art">
        <div :key="project.name" :class="['art', project.name]">
          <img v-if="project.image" :src="asset(project.image)" :srcset="imageSrcset(project)" sizes="(max-width:767px) 90vw, 610px" :alt="project.imageAlt" width="1400" height="900" loading="lazy">
          <div v-else-if="project.name === 'ALRC'" class="timing" aria-hidden="true">
            <span v-for="(line, i) in ['Kengwang', project.name, project.description]" :key="line"><small>00:0{{ i * 2 }}.00</small><b :style="{animationDelay: i * 1.15 + 's'}">{{ line }}</b></span>
          </div>
          <svg v-else-if="project.name === 'Depository'" viewBox="0 0 480 240" aria-hidden="true">
            <g v-for="i in 6" :key="i" :transform="'rotate(' + i * 60 + ' 240 120)'">
              <path d="M240 120H324L342 138M324 120L342 102" />
              <circle cx="342" cy="138" r="6"/><circle cx="342" cy="102" r="6"/><circle cx="324" cy="120" r="9"/>
            </g>
            <circle cx="240" cy="120" r="21"/>
          </svg>
          <svg v-else viewBox="0 0 480 240" aria-hidden="true">
            <circle v-for="n in 12" :key="n" cx="240" cy="120" :r="n * 13" :style="{animationDelay: n * 90 + 'ms'}"/>
            <path d="M15 120H180L194 111L204 127L218 104L230 141L240 65L251 171L262 107L276 127L284 115L294 120H465"/>
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.project-nav,.project-tabs,.project-tabs button { display:flex; align-items:center; }
.project-nav { border-block:1px solid var(--line); justify-content:space-between; gap:5%; }
.project-tabs { flex:1; justify-content:space-between; }
.project-tabs button { gap:12px; min-height:92px; font-weight:610; font-size:clamp(15px,1.45vw,21px); letter-spacing:-.025em; transition:color .25s; position:relative; }
.project-tabs button::after { content:""; position:absolute; height:2px; background:var(--red); bottom:-1px; inset-inline:0; transform:scaleX(0); transform-origin:left; transition:transform .35s; }
.project-tabs button[aria-selected=true]::after { transform:scaleX(1); }
.project-tabs button:hover { color:var(--accent); }
.project-tabs button svg { color:var(--muted); transition:color .25s, transform .3s; }
.project-tabs button[aria-selected=true] svg { color:var(--accent); transform:translateY(-2px); }
#project-panel { display:grid; grid-template-columns:36% 60%; justify-content:space-between; margin-top:52px; align-items:center; }
.project-story { animation:copy-enter .42s ease-out; }
h3 { font-size:clamp(28px,3.6vw,54px); font-weight:690; letter-spacing:-.04em; overflow-wrap:anywhere; }
p { font-size:16px; color:var(--muted); margin:20px 0 12px; }
.project-story > span { display:block; margin-bottom:38px; font-size:14px; color:var(--muted); }
.project-art { aspect-ratio:1.76; background:color-mix(in srgb,var(--tone) 19%,var(--surface-2)); overflow:hidden; transition:background .5s; border-radius:12px; }
.art { height:100%; display:grid; place-items:center; animation:reveal .65s cubic-bezier(.16,1,.3,1); }
.art img { height:100%; object-fit:contain; padding:4%; filter:drop-shadow(0 10px 13px #0003); }
.BiliDuang { position:relative; animation:frames .55s steps(9); }
.BiliDuang::after { content:""; position:absolute; left:4%; right:4%; height:3px; bottom:3%; background:var(--tone); transform-origin:left; animation:extend .95s ease-in-out both; }
@keyframes extend { from { transform:scaleX(0); } }
@keyframes frames { from { clip-path:inset(0 100% 0 0); } to { clip-path:inset(0); } }
@keyframes reveal { from { opacity:.5; transform:translateY(8%) scale(.9); } }
.art svg { width:90%; stroke:var(--tone); stroke-width:2; fill:none; }
.Depository path { stroke-dasharray:180; animation:connect 1s both; }
.Depository circle { fill:var(--ink); }
@keyframes connect { from { stroke-dashoffset:180; } }
.EarthQuakeWarning circle { animation:quake 1.5s both; opacity:.33; transform-origin:center; }
@keyframes quake { from { transform:scale(.1); opacity:0; } }
.timing { display:grid; gap:1em; font-size:clamp(13px,2vw,28px); }
.timing small { margin-right:1em; font: .55em var(--font-mono); color:var(--muted); }
.timing b { animation:highlight 1.15s linear both; background:linear-gradient(90deg,var(--ink) 50%,var(--muted) 50%) 0 0/200% 100%; background-clip:text; color:transparent; }
@keyframes highlight { from { background-position:100% 0; } }
@media(max-width:1000px) {
  .project-nav { gap:3%; }
  .project-tabs button { gap:6px; font-size:14px; min-height:76px; }
  .project-nav .text-link { font-size:12px; }
}
@media(max-width:767px) {
  .project-nav { display:grid; grid-template-columns:auto auto auto; justify-content:space-between; padding:10px 0; gap:0; }
  .project-tabs { display:contents; }
  .project-tabs button,.project-nav .text-link { min-height:46px; font-size:clamp(12px,3.6vw,16px); gap:6px; }
  .project-tabs button svg { width:16px; }
  .project-nav .text-link { justify-self:end; }
  .project-tabs button::after { display:none; }
  .project-tabs button[aria-selected=true] { color:var(--accent); }
  #project-panel { grid-template-columns:100%; gap:24px; margin-top:32px; }
  .project-art { grid-row:1; }
  p { font-size:14px; margin-block:12px; }
  .project-story > span { margin-bottom:18px; }
}
@media(max-width:560px) {
  .project-nav { grid-template-columns: minmax(max-content, 1fr) 1fr; column-gap:8px; }
  .project-nav .text-link { justify-self:start; }
}
</style>
