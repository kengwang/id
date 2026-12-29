<script setup lang="ts">
const props=defineProps<{ fingerprint:string; label:string }>()
const viewer=ref<HTMLDialogElement>()
const back=ref(false)
function open(){
  back.value=false
  viewer.value?.showModal()
}
function tilt(event:PointerEvent){
  if(event.pointerType!=='mouse' || back.value) return
  const el=event.currentTarget as HTMLElement
  const rect=el.getBoundingClientRect()
  el.style.setProperty('--rx', (0.5-(event.clientY-rect.top)/rect.height)*36+'deg')
  el.style.setProperty('--ry', ((event.clientX-rect.left)/rect.width-.5)*40+'deg')
}
</script>
<template>
  <button class="chip-mini" type="button" :aria-label="'查看 '+label+' 芯片'" @click="open">
    <SiliconDie :fingerprint="fingerprint"/>
  </button>
  <dialog ref="viewer" :aria-label="label+' 芯片'" @click.self="viewer?.close()">
    <div class="display-case">
      <header><strong>{{ label }}</strong><button class="icon-button" aria-label="关闭" @click="viewer?.close()"><AppIcon name="close"/></button></header>
      <button class="chip" :class="{ back }" :aria-pressed="back" aria-label="翻转芯片" @click="back=!back" @pointermove="tilt" @pointerleave="($event.currentTarget as HTMLElement).removeAttribute('style')">
        <span class="package">
          <span v-for="i in 7" :key="i" class="layer" :style="{transform:'translateZ('+(-i*2)+'px)'}"/>
          <SiliconDie class="face" :fingerprint="fingerprint"/>
          <span class="reverse"><PixelMark/><code>{{ props.fingerprint }}</code></span>
        </span>
      </button>
      <footer>
        <button class="text-link" @click="back=!back"><AppIcon name="refresh" :size="17"/>{{ back?'芯片正面':'背面指纹' }}</button>
        <CopyButton :text="fingerprint" label="复制指纹" />
      </footer>
    </div>
  </dialog>
</template>
<style scoped>
.chip-mini { width:70px; flex:none; line-height:1; }
.chip-mini .die { transform:perspective(250px) rotateX(20deg) rotateZ(-10deg); transition:transform .35s ease-out; }
.chip-mini:hover .die { transform:scale(1.08); }
dialog { margin:auto; border:0; background:var(--surface); color:var(--ink); padding:0; width:min(430px,92vw); border-radius:16px; }
dialog::backdrop { background:#0a0d10a8; }
.display-case { padding:22px; }
header,footer { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.chip { position:relative; display:block; width:90%; margin:26px auto; aspect-ratio:1; perspective:850px; }
.package { position:absolute; inset:0; transform-style:preserve-3d; transform:rotateX(var(--rx,18deg)) rotateY(var(--ry,-17deg)) rotateZ(-7deg); transition:transform .45s cubic-bezier(.16,1,.3,1); }
.back .package { transform:rotateY(180deg); }
.layer,.reverse { position:absolute; inset:10%; border-radius:6%; background:#171a21; }
.face { position:absolute; inset:0; }
.reverse { display:grid; align-content:center; justify-items:center; gap:16px; transform:translateZ(-15px) rotateY(180deg); color:#fff1db; border:1px solid #e6c690; backface-visibility:hidden; padding:8%; font-size:clamp(12px,3.6vw,16px); }
.reverse code { overflow-wrap:anywhere; max-width:100%; line-height:1.7; }
@media(max-width:767px){ .chip-mini{width:48px} .display-case {padding:16px} }
@media(prefers-reduced-motion:reduce){ .package,.chip-mini .die { transform:none; } }
</style>
