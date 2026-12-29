<script setup lang="ts">
const open=ref(false),over=ref(false)
const file=shallowRef<File>()
function show(){file.value=undefined;open.value=true}
function handle(e:DragEvent){
  if(!e.dataTransfer?.types.includes('Files'))return
  e.preventDefault()
  if(document.querySelector('dialog[open]'))return
  over.value=e.type==='dragover'
  if(e.type==='drop'){
    file.value=e.dataTransfer.files[0]
    open.value=true
  }
}
function clear(e:DragEvent){if(!e.relatedTarget)over.value=false}
onMounted(()=>{
  window.addEventListener('dragover',handle)
  window.addEventListener('dragleave',clear)
  window.addEventListener('drop',handle)
})
onBeforeUnmount(()=>{
  window.removeEventListener('dragover',handle)
  window.removeEventListener('dragleave',clear)
  window.removeEventListener('drop',handle)
})
</script>
<template>
  <button class="icon-button import-image" title="图片体素化" aria-label="图片体素化" @click="show"><AppIcon name="image" :size="22"/></button>
  <Teleport to="#teleports">
    <div v-if="over" class="drop-hint"><AppIcon name="cube" :size="46"/>图片体素化</div>
    <LazyImageStudio v-if="open" :file="file" @close="open=false;file=undefined"/>
  </Teleport>
</template>
<style scoped>
.import-image{position:absolute;bottom:3%;right:88px;color:var(--muted)}
.import-image:hover{color:var(--accent)}
.drop-hint{position:fixed;inset:0;z-index:65;display:grid;justify-items:center;align-content:center;gap:18px;background:#0e1824db;color:white;font-size:22px;pointer-events:none}
@media(max-width:767px){.import-image{bottom:-8px}}
</style>
