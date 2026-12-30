<script setup lang="ts">
import type {Skin} from '#shared/mascot'
import {createPortrait} from '../utils/voxel'
import type {FaceMode} from '../utils/visor'
const props=defineProps<{skin:Skin}>()
const canvas=ref<HTMLCanvasElement>()
const faces:Partial<Record<Skin,FaceMode>>={panic:'surprise',engineer:'think',key:'check',confused:'wonder',chip:'happy',mail:'awake'}
let paint:ReturnType<typeof createPortrait>|undefined
function draw(){
  const ctx=canvas.value?.getContext('2d')
  if(!ctx)return
  paint??=createPortrait(ctx)
  paint(.42,.28,0,faces[props.skin]||'prompt')
}
watch(()=>props.skin,draw)
onMounted(draw)
</script>
<template>
  <span class="reaction" aria-hidden="true">
    <canvas ref="canvas" width="224" height="190"/><PetGear :skin="skin"/>
  </span>
</template>
<style scoped>
.reaction {position:relative;display:inline-block;vertical-align:middle;width:52px;aspect-ratio:1;pointer-events:none;flex:none}
canvas {position:absolute;left:-20%;top:-19%;width:140%;max-width:none}
</style>
