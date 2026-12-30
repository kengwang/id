<script setup lang="ts">
import { columns,renderRelief,type Column } from '../utils/relief'
const props=defineProps<{file?:File}>()
defineEmits<{close:[]}>()
const input=ref<HTMLInputElement>(), canvas=ref<HTMLCanvasElement>()
const depth=ref(9), resolution=ref(48), zoom=ref(1)
const angle=ref(.4), tilt=ref(.29)
const error=ref(''), name=ref(''), busy=ref(false)
const count=ref(0)
let source:ImageBitmap|undefined
let data:Column[]=[]
let raf=0,version=0
let drag:{ x:number; y:number; a:number; p:number }|undefined
function paint(target:HTMLCanvasElement){
  renderRelief(target.getContext('2d')!,data,resolution.value,depth.value,angle.value,tilt.value,zoom.value)
}
function schedule(){
  if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(canvas.value)paint(canvas.value)})
}
function sample(){
  if(!source)return
  const tmp=document.createElement('canvas')
  const unit=resolution.value/Math.max(source.width,source.height)
  const w=tmp.width=Math.max(1,Math.round(unit*source.width))
  const h=tmp.height=Math.max(1,Math.round(unit*source.height))
  const ctx=tmp.getContext('2d',{willReadFrequently:true})!
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(source,0,0,w,h)
  data=columns(ctx.getImageData(0,0,w,h).data,w,h)
  count.value=data.length
  error.value=count.value?'':'图片完全透明，请更换图片'
  schedule()
}
function reset(){angle.value=.4;tilt.value=.29;zoom.value=1}
async function read(file?:File){
  if(!file)return
  const ticket=++version
  busy.value=false
  if(!/^image\/(png|jpeg|webp|avif|gif|bmp)$/i.test(file.type)){error.value='请选择 PNG、JPEG、WebP、AVIF、GIF 或 BMP 图片';return}
  busy.value=true
  try{
    const next=await createImageBitmap(file)
    if(ticket!==version){next.close();return}
    source?.close()
    source=next;name.value=file.name;reset();sample()
  }catch{if(ticket===version)error.value='无法解码图片，请更换文件'}
  finally{if(ticket===version)busy.value=false}
}
function down(e:PointerEvent){
  if(!e.isPrimary||!canvas.value)return
  canvas.value.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,a:angle.value,p:tilt.value}
}
function move(e:PointerEvent){
  if(!drag||!e.isPrimary)return
  angle.value=drag.a-(e.clientX-drag.x)*.012
  tilt.value=Math.min(1.4,Math.max(-1.4,drag.p+(e.clientY-drag.y)*.009))
}
function save(){
  const out=document.createElement('canvas')
  out.width=out.height=2160
  paint(out)
  out.toBlob(blob=>{
    if(!blob){error.value='导出失败';return}
    const a=document.createElement('a')
    a.href=URL.createObjectURL(blob);a.download='voxel.png';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  })
}
watch(resolution,sample)
watch([depth,angle,tilt,zoom],schedule)
onMounted(()=>read(props.file))
onBeforeUnmount(()=>{version++;source?.close();cancelAnimationFrame(raf)})
</script>
<template>
  <StudioDialog title="图片体素化" @close="$emit('close')">
    <template #icon><PetReaction v-if="count" skin="engineer"/></template>
    <div class="stage" @dragover.prevent @drop.stop.prevent="read($event.dataTransfer?.files[0])">
      <canvas v-show="count" ref="canvas" width="1050" height="880" aria-label="图片体素模型" tabindex="0"
        @pointerdown="down" @pointermove="move" @lostpointercapture="drag=undefined"
        @keydown.left.prevent="angle+=.2" @keydown.right.prevent="angle-=.2" @keydown.home.prevent="reset"
        @keydown.up.prevent="tilt=Math.min(1.4,tilt+.12)" @keydown.down.prevent="tilt=Math.max(-1.4,tilt-.12)"/>
      <button v-if="!count" class="dropzone" @click="input?.click()"><AppIcon name="image" :size="40"/>{{busy?'处理中…':'拖入或选择本地图片'}}</button>
      <span v-else>{{name}}</span>
    </div>
    <p v-if="error" role="alert">{{error}}</p>
    <input ref="input" type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/bmp" hidden @change="read(input?.files?.[0]); if(input)input.value=''">
    <template v-if="count">
      <div class="controls options">
        <label>精度<input type="range" min="12" max="88" step="2" v-model.number="resolution">{{resolution}}</label>
        <label>深度<input type="range" min="1" max="20" v-model.number="depth">{{depth}}</label>
        <label>缩放<input type="range" min=".5" max="2" step=".05" v-model.number="zoom"></label>
      </div>
      <div class="controls">
        <button class="button button-primary" @click="save">导出 PNG</button>
        <button class="button button-quiet" @click="input?.click()">更换图片</button>
        <button class="icon-button" @click="reset" aria-label="复位"><AppIcon name="rewind"/></button>
      </div>
    </template>
  </StudioDialog>
</template>
<style scoped>
.stage {display:grid;place-items:center;background:#202631}
canvas {width:100%;max-height:56dvh;object-fit:contain;cursor:grab;touch-action:none}
canvas:active {cursor:grabbing}
.dropzone {display:grid;justify-items:center;gap:16px;place-content:center;width:100%;min-height:290px}
.stage span {position:absolute;bottom:12px;left:16px;max-width:80%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:12px var(--font-mono);color:#fff}
.options label {flex:1;min-width:155px}
.options input {width:70px}
p {margin-top:14px;color:var(--accent)}
</style>
