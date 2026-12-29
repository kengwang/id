<script setup lang="ts">
const props=defineProps<{error:{statusCode:number}}>()
const missing=props.error.statusCode===404
const path=ref('')
const repairing=ref(false)
let timer:ReturnType<typeof setTimeout>
onMounted(()=>{path.value=location.pathname})
onBeforeUnmount(()=>clearTimeout(timer))
function repair(){
  if(repairing.value)return
  repairing.value=true
  timer=setTimeout(()=>clearError({redirect:'/'}),matchMedia('(prefers-reduced-motion: reduce)').matches?0:1250)
}
</script>
<template>
  <div class="failure shell">
    <section class="error-page">
      <span class="error-code">{{ error.statusCode }}</span>
      <h1 aria-live="polite">{{ repairing?'已修复':missing?'页面不存在':'页面暂时无法打开' }}</h1>
      <code v-if="missing">{{ path }}</code>
      <NuxtLink to="/" class="button button-primary" @click="clearError()">返回首页 <AppIcon name="right"/></NuxtLink>
    </section>
    <VoxelPortrait v-if="missing" recovery :broken="!repairing" @repair="repair"/>
  </div>
</template>
<style scoped>
.failure { display:grid; grid-template-columns:44% 54%; align-items:center; min-height:96svh; }
.failure code { overflow-wrap:anywhere; font-size:14px; color:var(--muted); }
@media(max-width:767px){
  .failure { grid-template-columns:100%; align-content:center; gap:25px; }
  .error-page { min-height:0; gap:18px; }
}
</style>
