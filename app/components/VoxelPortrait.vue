<script setup lang="ts">
const props = defineProps<{ pixel?: boolean; broken?: boolean; recovery?: boolean }>()
const emit=defineEmits<{ repair:[] }>()
const asset = useAsset()
const { frame,canvas,gpuCanvas,ready,enhanced,expanded,debug,pinned,scanning,lens,metrics,info,face,effect,gesture,lifted,
  rear,panel,boot,dizzy,curious,offline,dark,service,reboot,powered,setPower,
  inspect,down,move,up,leave,interact,toggleLayers,nudge,fallback } = usePortrait(() => !!props.pixel,()=>!!props.broken,!!props.recovery)
</script>

<template>
  <div ref="frame" class="voxel-scene" :data-face="face" :data-gesture="gesture" :class="{ expanded, debug, scanning, offline, dark, curious, recovery, lifted, booting:boot, grounded:!powered }">
    <img v-if="!ready" class="portrait-fallback" :src="asset('images/avatar.webp')" alt="Kengwang 的像素头像" width="460" height="460">
    <svg v-if="ready" class="guides" viewBox="0 0 600 510" fill="none" aria-hidden="true">
      <g stroke="currentColor" stroke-width="1" stroke-dasharray="4 5">
        <path d="M38 140L557 252M56 254L550 135M38 337L518 450M84 455L555 335M115 90V403M485 90V403" />
      </g>
      <g stroke="currentColor" stroke-width="1.6">
        <path v-for="(pos,i) in [[115,157],[485,151],[115,355],[485,352],[300,100],[300,398]]" :key="i" :transform="'translate('+pos.join(' ')+')'" d="M-6 0H6M0 -6V6"/>
      </g>
      <g v-for="(cube,i) in [[76,202,1.08],[123,74,.62],[464,77,.85],[530,273,1.12],[78,382,.65],[464,432,.72]]"
        :key="i" :transform="'translate('+cube[0]+' '+cube[1]+') scale('+cube[2]+')'">
        <g class="loose" :class="{ wire:i===2 || i===4 }" :style="{ '--shift': (i===0 || i===1 || i===4 ? -1 : 1), '--delay': i*60 + 'ms' }">
          <path d="M0 0L-14 -6V10L0 16Z" fill="#f13d24"/>
          <path d="M0 0L14 -6V10L0 16Z" fill="#a72012"/>
          <path d="M0 0L-14 -6L0 -12L14 -6Z" fill="#ff7954"/>
        </g>
      </g>
    </svg>
    <button type="button" :disabled="!powered || !ready || panel" class="object" :aria-label="!powered?'像素头像已关机':recovery?'修复头像':debug ? '选择体素' : scanning ? '透视头像' : rear?'打开维护面板':'与像素头像互动'"
      aria-keyshortcuts="ArrowLeft ArrowRight Home End" @keydown.left.prevent="nudge(.4)" @keydown.right.prevent="nudge(-.4)" @keydown.home.prevent="nudge(0)" @keydown.end.prevent="!recovery && !debug && service(true)"
      @pointerdown="down" @pointerup="up" @lostpointercapture="up" @pointercancel="up" @pointermove="move" @pointerleave="leave" @contextmenu.prevent @click="recovery?emit('repair'):interact($event)">
      <canvas v-show="!enhanced" ref="canvas" width="960" height="816" aria-hidden="true" />
      <canvas v-show="enhanced" ref="gpuCanvas" aria-hidden="true" @webglcontextlost.prevent="fallback" />
      <svg v-if="effect" class="emote" :class="effect" viewBox="0 0 200 38" aria-hidden="true">
        <g v-if="effect==='heart'||effect==='blush'" fill="#ff4962">
          <path v-for="i in 3" :key="i" :transform="'translate('+(i*40+10)+' '+(i===2?4:17)+')'" d="M3 0h6v3h3V0h6v3h3v6h-3v3h-3v3h-3v3H9v-3H6v-3H3V9H0V3h3Z"/>
        </g>
        <path v-else-if="effect==='question'" fill="#f38728" d="M141 3h16v4h4v10h-5v4h-5v4h-6v-8h6v-4h4V9h-11v5h-6V7h3zM145 29h6v6h-6z"/>
        <g v-else-if="effect==='sleep'" fill="currentColor">
          <path v-for="i in 3" :key="i" :transform="'translate('+(i*19+110)+' '+(29-i*8)+') scale('+(i*.24+.42)+')'" d="M0 0h16v6h-4v4H8v4h8v4H0v-6h4V8h4V4H0z"/>
        </g>
        <g v-else-if="effect==='steam'" fill="var(--red)">
          <path v-for="i in 2" :key="i" :transform="'translate('+(i===1?24:160)+' 2)'" d="M0 0h5v8h5v7H5v9H0V13h5v-3H0zM14 7h5v8h4v7h-4v6h-5V18h4v-1h-4z"/>
        </g>
        <g v-else fill="currentColor"><rect v-for="i in 3" :key="i" :x="58+16*i" y="15" width="8" height="8"/></g>
      </svg>
      <span v-if="rear && !panel" aria-hidden="true" class="hatch"><PixelMark/><i/><i/><i/></span>
      <svg v-if="dizzy" class="stars" viewBox="0 0 200 44" aria-hidden="true">
        <path v-for="n in 3" :key="n" :transform="'translate('+(n*75-60)+' '+(n===2?11:28)+')'" d="M-2 -10H2V-4H5V-2H10V2H5V4H2V10H-2V4H-5V2H-10V-2H-5V-4H-2Z"/>
      </svg>
      <span v-if="scanning" class="lens" :style="{ left:lens.x*100+'%', top:lens.y*100+'%' }" aria-hidden="true" />
    </button>
    <template v-if="debug">
      <span class="metrics">{{ metrics }}</span>
      <code class="inspect-data" aria-live="polite">{{ info }}</code>
      <button type="button" class="icon-button close-debug" aria-label="退出调试" @click="inspect"><AppIcon name="close" /></button>
    </template>
    <LazyBackPanel v-if="panel" :boot="boot" @reset="reboot" @close="service(false)" @shutdown="setPower(false)"/>
    <button v-if="!powered" type="button" class="icon-button power-on" title="开机" aria-label="开机" @click="setPower(true)">
      <AppIcon name="power" :size="23"/>
    </button>
    <ImageDrop v-if="!recovery && !panel && !debug"/>
    <FloatingPortrait v-if="powered && frame && ready && !recovery" :anchor="frame" :offline="offline" :pixel="!!pixel"/>
    <button v-if="powered && enhanced && !debug && !recovery && !panel" type="button" class="scan-button icon-button" aria-label="透视电路" title="透视电路 (Shift)" :aria-pressed="pinned" @click="pinned = !pinned">
      <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true">
        <path d="M3 8V4a1 1 0 011-1h4m8 0h4a1 1 0 011 1v4m0 8v4a1 1 0 01-1 1h-4M8 21H4a1 1 0 01-1-1v-4M2 12h20"/>
        <path d="M8 9V7h8v2m0 6v2H8v-2"/>
      </svg>
    </button>
    <button v-if="powered && ready && !panel && !recovery" title="拆解 / 组装" class="assemble icon-button" :aria-label="expanded ? '组装头像' : '分解头像'" :aria-pressed="expanded" @click="toggleLayers">
      <svg viewBox="0 0 26 26" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true">
        <path d="M3 8L13 3L23 8L13 13Z"/><path d="M3 13L13 18L23 13"/><path d="M3 18L13 23L23 18"/>
      </svg>
    </button>
  </div>
</template>

<style scoped>
.emote {position:absolute;top:3%;left:17%;width:66%;pointer-events:none}
.emote path,.emote rect {animation:signal 1.25s ease-out both}
.emote :nth-child(2) {animation-delay:.12s}
.emote :nth-child(3) {animation-delay:.23s}
@keyframes signal {0%{opacity:0;translate:0 12px}20%,70%{opacity:1}100%{opacity:0;translate:0 -6px}}
.lifted::before {opacity:.55;transform:scale(.7)}
.lifted .object {touch-action:none}
.hatch { position:absolute; width:33%; aspect-ratio:1.25; left:var(--rear-x); top:var(--rear-y); transform:translate(-50%,-50%) var(--rear-matrix); color:#d7dedb; background:#22282e; display:grid; justify-items:center; align-content:center; gap:5%; box-shadow:inset 0 0 0 3px #626769, inset 0 0 0 6px #13191d; }
.hatch svg { width:40%; height:auto; }
.hatch i { width:46%; height:3px; background:#0b0d0e; }
.stars { position:absolute; top:7%; left:26%; width:48%; fill:#ffad22; animation:dizzy 1.25s ease-out both; }
@keyframes dizzy { 0% { transform:translateY(55%) rotate(-16deg); opacity:0; } 28% {opacity:1} 75% { opacity:1; transform:rotate(12deg); } 100% { opacity:0; transform:translateY(-45%); } }
.object:disabled { opacity:1; cursor:default; }
.booting .object { filter:brightness(.34); }
.recovery .object { cursor:pointer; }
.dark:not(.offline) .object canvas { filter:drop-shadow(0 8px 13px #45dbc418); }
.offline canvas { filter:saturate(.55); }
.voxel-scene { position:relative; width:100%; aspect-ratio:1/.85; isolation:isolate; color:var(--muted); }
.voxel-scene[data-flying] { z-index:14; pointer-events:none; }
.voxel-scene[data-flying] .object { position:fixed; inset:0 auto auto 0; width:var(--flight-width); height:var(--flight-height); transform:var(--takeoff); opacity:var(--head-opacity); will-change:transform; }
.voxel-scene[data-flying]::before,.voxel-scene[data-flying] > :not(.object) { opacity:var(--scene-opacity); }
.voxel-scene[data-docked] { opacity:0; pointer-events:none; }
.voxel-scene::before { content:""; position:absolute; inset:84% 15% 0; background:radial-gradient(ellipse closest-side,#28180d36, transparent); transform:rotate(3deg); transition:transform .5s; }
.voxel-scene.expanded::before { transform:scale(1.24); }
.guides,.object,canvas { position:absolute; inset:0; width:100%; height:100%; }
.guides { overflow:visible; }
.guides > g:first-child { opacity:.38; }
.guides > g:nth-child(2) { opacity:.83; }
.wire path { fill:none; stroke:currentColor; stroke-width:1.4; }
.loose { transition:transform .52s cubic-bezier(.16,1,.3,1) var(--delay); }
.expanded .loose { transform:translateX(calc(24px * var(--shift))); }
.object { cursor:grab; touch-action:pan-y; user-select:none; }
.object:active { cursor:grabbing; }
.assemble { position:absolute; bottom:3%; right:0; }
.assemble:hover, .assemble[aria-pressed=true] { color:var(--accent); }
.assemble path { transition:transform .3s; }
.expanded .assemble path:first-child { transform:translateY(-2px); }
.expanded .assemble path:last-child { transform:translateY(2px); }
.portrait-fallback { position:absolute; inset:12% auto auto 18%; width:64%; border-radius:12px; }
.power-on { position:absolute; bottom:3%; right:0; width:42px; height:42px; background:var(--surface); color:var(--accent); border:1px solid var(--line); border-radius:50%; }
.grounded .object { pointer-events:none; }
.grounded .object canvas { translate:0 10%; filter:saturate(.62) brightness(.72); }
.grounded::before { transform:translateY(6%) scale(.87,.48); background:radial-gradient(ellipse closest-side,#160a0585,transparent); }
.grounded .guides { opacity:0; }
.grounded :deep(.import-image) { right:50px; }
@media(prefers-reduced-motion:no-preference) {
  .object canvas { transition:translate .68s cubic-bezier(.18,.87,.24,1),filter .4s; }
  .grounded .object canvas { animation:touchdown .85s both; }
  .guides { transition:opacity .32s; }
  .power-on { animation:power-ready .45s .4s both; }
}
@keyframes touchdown {
  0%,25% { translate:0 0; animation-timing-function:ease-in; }
  66% { translate:0 10%; animation-timing-function:ease-out; }
  78% { translate:0 8.7%; animation-timing-function:ease-in; }
  100% { translate:0 10%; }
}
@keyframes power-ready { from { opacity:0; transform:scale(.8); } }
@media(max-width:767px) { .voxel-scene { width:min(100%,440px); justify-self:center; } }
.object { -webkit-touch-callout:none; -webkit-user-select:none; }
.object canvas { pointer-events:none; }
.scan-button,.close-debug { position:absolute; right:44px; bottom:3%; }
.scan-button:hover,.scanning .scan-button { color:var(--accent); }
.scanning .object { cursor:crosshair; touch-action:none; overflow:hidden; }
.lens { position:absolute; width:41%; aspect-ratio:1; border:1.5px solid #55e1c2; border-radius:50%; transform:translate(-50%,-50%); pointer-events:none; box-shadow:inset 0 0 0 3px #0d2828a6,0 1px 4px #0a302d55; }
.lens::before,.lens::after { content:""; position:absolute; inset:50% auto auto 50%; background:#fff; width:13px; height:1px; transform:translate(-50%,-50%); }
.lens::after { transform:translate(-50%,-50%) rotate(90deg); }
.metrics,.inspect-data { position:absolute; left:0; pointer-events:none; color:var(--ink); font:12px/1.5 var(--font-mono); }
.metrics { top:2%; }
.inspect-data { bottom:calc(3% + 9px); }
.debug .guides { opacity:.2; }
.debug .object { cursor:crosshair; }
@media(max-width:767px) {
  .metrics,.inspect-data { font-size:11px; }
  .inspect-data { max-width:calc(100% - 85px); bottom:0; }
  .scan-button,.close-debug,.assemble,.power-on { bottom:-8px; }
}
</style>
