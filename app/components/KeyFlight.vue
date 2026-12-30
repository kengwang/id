<script setup lang="ts">
import { createPortrait } from '../utils/voxel'
const avatar=ref<HTMLCanvasElement>()
let timer:ReturnType<typeof setTimeout>
onMounted(()=>{
  const ctx=avatar.value?.getContext('2d')
  if (!ctx) return
  const paint=createPortrait(ctx)
  paint(.64,.27,0,'right')
  timer=setTimeout(()=>paint(.64,.27,0,'check'),620)
})
onBeforeUnmount(()=>clearTimeout(timer))
</script>
<template>
  <div class="key-flight" aria-hidden="true">
    <canvas width="320" height="272" ref="avatar"/>
    <PetGear skin="key" class="catch"/>
    <svg viewBox="0 0 48 24"><path fill="#ffce57" stroke="#5e350e" stroke-width="1.4" fill-rule="evenodd" d="M1 8h4V4h12v4h4v2h25v10h-5v-4h-5v4h-5v-6H21v3h-4v4H5v-4H1zm6 2v5h7v-5Z"/></svg>
  </div>
</template>
<style scoped>
.key-flight { position:fixed; z-index:60; bottom:max(6vh,32px); right:clamp(20px,5vw,90px); width:152px; pointer-events:none; animation:slot 1.8s both; filter:drop-shadow(0 12px 10px #1314164a); }
canvas { width:100%; }
.catch {position:absolute;left:16%;width:68%;animation:catch .7s ease-out both}
@keyframes catch {from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
svg:not(.catch) { position:absolute; top:53%; right:24%; width:32%; transform-origin:right; animation:key .72s cubic-bezier(.36,0,.24,1) both; }
@keyframes slot{ 0%,100%{opacity:0;transform:translateY(12px)} 15%,80%{opacity:1;transform:none} }
@keyframes key { from{ transform:translate(-220%,-110%) rotate(-30deg); } 65%{transform:translateX(-20%)} to{transform:scaleX(0)} }
@media(prefers-reduced-motion: reduce){.key-flight{display:none}}
</style>
