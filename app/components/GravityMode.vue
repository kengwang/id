<script setup lang="ts">
import type { startGravity } from '../utils/gravity'
const dialog=ref<HTMLDialogElement>()
const stage=ref<HTMLDivElement>()
const active=ref(false),loading=ref(false),failed=ref(false)
const route=useRoute()
let physics:ReturnType<typeof startGravity>|undefined
let epoch=0
function finish(){
  ++epoch
  physics?.dispose()
  physics=undefined
  dialog.value?.close()
  active.value=loading.value=false
}
async function launch(){
  if(loading.value||active.value||document.querySelector('dialog[open]'))return
  const ticket=++epoch
  failed.value=false;loading.value=true
  try{
    const engine=await import('../utils/gravity')
    await engine.initGravity()
    if(ticket!==epoch||!stage.value||!dialog.value)return
    physics=engine.startGravity(stage.value,finish)
    active.value=true
    dialog.value.showModal()
  }catch(err){
    if(ticket===epoch){finish();failed.value=true;console.error(err)}
  }finally{ if(ticket===epoch)loading.value=false }
}
function key(e:KeyboardEvent){
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||(e.target as HTMLElement)?.closest('input,textarea,select,[contenteditable]'))return
  if(e.key==='Escape'&&loading.value)finish()
  if(e.code==='KeyG'&&!active.value)void launch()
}
function resize(){ if(active.value)finish() }
watch(()=>route.fullPath,finish)
onMounted(()=>{window.addEventListener('keydown',key);window.addEventListener('resize',resize)})
onBeforeUnmount(()=>{finish();window.removeEventListener('keydown',key);window.removeEventListener('resize',resize)})
</script>
<template>
  <button class="icon-button gravity" :disabled="loading" aria-label="解除重力" aria-keyshortcuts="G" title="解除重力 (G)" @click="launch">
    <AppIcon :name="loading?'refresh':'gravity'" :size="21" :class="{spin:loading}"/>
  </button>
  <span v-if="failed" class="failed" role="alert">重力引擎加载失败</span>
  <Teleport to="#teleports">
    <dialog ref="dialog" class="gravity-mode" aria-label="重力模式" @cancel.prevent="physics?.restore()">
      <div ref="stage" class="gravity-space" aria-hidden="true"/>
      <PetReaction v-if="active" class="hanging" skin="panic"/>
      <button class="button button-primary" title="Esc" @click="physics?.restore()"><AppIcon name="rewind" :size="17"/>恢复页面</button>
    </dialog>
  </Teleport>
</template>
<style>
.gravity-mode {position:fixed;inset:0;border:0;max-width:none;max-height:none;width:100%;height:100%;overflow:hidden;margin:0;padding:0;background:var(--bg);color:var(--ink)}
.gravity-space {position:absolute;inset:0;touch-action:none;user-select:none}
.falling {position:absolute;inset:0 auto auto 0;cursor:grab;will-change:transform;overflow:hidden}
.falling * {pointer-events:none!important;animation:none!important;transition:none!important}
.falling.grab {z-index:1;cursor:grabbing}
.gravity-mode>.button {position:absolute;top:18px;right:18px;min-height:42px}
.gravity-mode .hanging {position:absolute;right:54px;top:56px;width:66px;transform-origin:50% 0;animation:hang-on 1s ease-in-out 3}
@keyframes hang-on {25%{transform:rotate(15deg)}75%{transform:rotate(-12deg)}}
.gravity .spin {animation:gravity-spin .8s infinite linear}
@keyframes gravity-spin {to{transform:rotate(1turn)}}
.header-actions .failed {position:absolute;right:20px;top:100%;background:var(--surface);padding:10px}
@media(max-width:390px){ .header-inner:has(.gravity){gap:8px}.header-inner:has(.gravity) .main-nav{gap:12px}.header-actions .icon-button{width:31px} }
</style>
