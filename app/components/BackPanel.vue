<script setup lang="ts">
import { encode } from 'uqr'
import keys from '../../content/keys.generated.json'

defineProps<{ boot:string }>()
defineEmits<{ reset:[]; close:[]; shutdown:[] }>()
const asset=useAsset()
const config=useRuntimeConfig()
const url=new URL(config.app.baseURL,config.public.siteUrl).href
const qr=encode(url,{border:4}).data
const dots=qr.flatMap((row,y)=>row.map((bit,x)=>bit?'M'+x+' '+y+'h1v1h-1Z':'')).join('')
const time=ref('')
const port=ref(false)
function clock(){time.value=new Date().toTimeString().slice(0,8)}
let timer:ReturnType<typeof setInterval>
onMounted(()=>{clock();timer=setInterval(clock,1000)})
onBeforeUnmount(()=>clearInterval(timer))
</script>
<template>
  <section class="rear-panel" aria-label="维护面板" :class="{ reboot:boot }">
    <header><PixelMark/><time>{{ boot||time }}</time>
      <button aria-label="返回正面" @click="$emit('close')"><AppIcon name="close" :size="18"/></button>
    </header>
    <div class="pcb">
      <div class="cpu"><SiliconDie :fingerprint="keys[0]?.fingerprint||url" /><b>KW</b></div>
      <a :href="url" :aria-label="'主页二维码 '+url">
        <svg :viewBox="'0 0 '+qr.length+' '+qr.length" shape-rendering="crispEdges"><path :d="dots"/></svg>
      </a>
    </div>
    <footer>
      <button class="port" aria-label="维护接口" :aria-expanded="port" @click="port=!port"><i/></button>
      <button class="power" type="button" aria-label="关机" title="关机" :disabled="!!boot" @click="$emit('shutdown')"><AppIcon name="power" :size="21"/></button>
      <button class="reset" :disabled="!!boot" @click="port=false; $emit('reset')">RESET</button>
    </footer>
    <nav v-if="port" aria-label="维护接口">
      <a v-for="f in ['me.json','projects.json','keys/index.json','llms.txt']" :key="f" :href="asset(f)" target="_blank" rel="noopener">{{ f }} <AppIcon name="external" :size="14"/></a>
    </nav>
  </section>
</template>
<style scoped>
.rear-panel { position:absolute; width:55%; min-width:min(232px,90%); max-width:330px; left:50%; top:50%; transform:translate(-50%,-50%); color:#f4f2ec; padding:12px 16px; background:#1d2329; box-shadow:inset 0 0 0 4px #444950,0 13px 25px #0908074d; border-radius:8px; font:13px var(--font-mono); animation:open .34s ease-out; }
@keyframes open { from { opacity:.25; transform:translate(-50%,-50%) scale(.76); } }
header,footer,.pcb,nav a { display:flex; align-items:center; justify-content:space-between; }
header button,.port { display:grid; place-items:center; height:36px; width:36px; }
header svg { width:36px; }
time { color:#70f7da; font-weight:650; letter-spacing:.06em; padding:6px 9px; background:#0e1618; }
.pcb { gap:6%; padding:10px 0 14px; }
.cpu,.pcb a { position:relative; width:47%; display:flex; }
.cpu b { position:absolute; inset:33%; background:#131a1c; display:grid; place-items:center; color:#ffda8b; font-size:clamp(13px,1.35vw,18px); }
.pcb svg { background:white; fill:black; width:100%; }
.port { width:34%; }
.power { display:grid; place-items:center; width:38px; height:38px; border-radius:50%; color:#70f7da; background:#0e1618; border:1px solid #48625e; }
.power:hover,.power:focus-visible { color:#ff9f7c; border-color:currentColor; }
.power:active { transform:translateY(2px); }
.port i { width:100%; height:22px; background:#090d0f; border:2px solid #878f97; border-radius:7px; display:grid; place-items:center; transition:transform .3s; }
.port i::after { content:""; height:6px; width:76%; background:repeating-linear-gradient(90deg,#e0aa5e 0 3px,#71462b 3px 6px); }
.port[aria-expanded=true] i { transform:rotateX(50deg); }
.reset { color:white; background:#ba2d1b; border-radius:4px; padding:8px 14px; font-weight:bold; box-shadow:0 3px 0 #730d09; }
.reset:active { transform:translateY(2px); }
nav { position:absolute; inset:auto 10px 54px; background:#101a1e; padding:6px 12px; box-shadow:0 7px 20px #0c0f1380; }
nav a { padding:8px 0; }
nav a:hover { color:#70f7da; }
.reboot .pcb { opacity:.25; }
</style>
