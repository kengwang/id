<script setup lang="ts">
defineProps<{title:string}>()
const dialog=ref<HTMLDialogElement>()
defineEmits<{close:[]}>()
onMounted(()=>dialog.value?.showModal())
onBeforeUnmount(()=>dialog.value?.close())
</script>
<template>
  <dialog ref="dialog" class="studio" :aria-label="title" @click.self="dialog?.close()" @close="$emit('close')">
    <div class="studio-body">
      <header><h2><slot name="icon"/>{{title}}</h2><button class="icon-button" aria-label="关闭" @click="dialog?.close()"><AppIcon name="close"/></button></header>
      <slot/>
    </div>
  </dialog>
</template>
<style>
html:has(.studio[open]) {overflow:hidden}
.studio { padding:0; width:min(780px,95vw); max-height:92dvh; margin:auto; border:0; border-radius:16px; color:var(--ink); background:var(--surface); }
.studio[open] {animation:copy-enter .27s ease-out}
.studio::backdrop {background:#0a1017b8}
.studio-body {padding:clamp(16px,4vw,32px)}
.studio header,.studio .controls {display:flex; align-items:center; gap:12px; flex-wrap:wrap}
.studio header {justify-content:space-between; margin-bottom:22px;flex-wrap:nowrap}
.studio header h2:not(.sr-only) {font-size:clamp(17px,3vw,24px);overflow-wrap:anywhere}
.studio .controls {margin-top:18px; font-size:13px}
.studio .controls input[type=range] {min-width:60px;flex:1}
.studio .button {min-height:40px;font-size:13px;padding:10px 14px}
.studio select,.studio textarea {background:var(--surface-2); padding:10px; border-radius:8px;}
.studio .stage {position:relative;border-radius:12px;background:#141d25;color:#fff;overflow:hidden}
.studio .controls label {display:flex;align-items:center;gap:8px}
.studio .controls button:disabled {cursor:default}
</style>
