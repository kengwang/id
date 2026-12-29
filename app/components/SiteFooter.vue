<script setup lang="ts">
import { site } from '../../content/site'
const route=useRoute()
const open=ref(false)
const block=ref<HTMLButtonElement>()
function close(){
  open.value=false
  block.value?.focus({preventScroll:true})
  block.value?.scrollIntoView({block:'end'})
}
watch(()=>route.path,()=>{open.value=false})
</script>

<template>
  <footer class="site-footer">
    <div class="shell footer-top">
      <NuxtLink to="/" class="footer-signature">Kengwang<span>.</span></NuxtLink>
      <div class="footer-links">
        <a :href="site.blog" target="_blank" rel="noopener noreferrer">博客 <AppIcon name="external" :size="14" /></a>
        <a :href="'mailto:' + site.email">联系我 <AppIcon name="mail" :size="16" /></a>
        <a :href="site.telegram" target="_blank" rel="noopener noreferrer">Telegram <AppIcon name="external" :size="14" /></a>
      </div>
    </div>
    <div class="shell footer-bottom"><span>© {{ new Date().getFullYear() }} Kengwang</span>
      <button ref="block" class="dig" :aria-expanded="open" title="地下开发史" aria-label="地下开发史" @click="open=!open">
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path d="M2 8 16 1 30 8 16 15Z" fill="#ff8254"/><path d="M2 8 16 15V31L2 24Z" fill="#e93e25"/><path d="M16 15 30 8V24L16 31Z" fill="#ad291a"/>
          <path d="M6 14l5 2.5v4L6 18zm14 6 4-2v5l-4 2z" fill="#0003"/>
        </svg>
      </button>
    </div>
    <LazyExcavation v-if="open" @close="close"/>
  </footer>
</template>
<style scoped>
.footer-bottom { align-items:center; }
.dig { display:grid; place-items:center; width:46px; height:46px; }
.dig svg { animation:loose 4s ease-in-out infinite; }
.dig:is(:hover,:focus-visible) svg { animation:none; transform:translateY(-5px); }
@keyframes loose { 78%,94%{ transform:none } 82%{ transform:translateY(-3px) rotate(-9deg) } 88% { transform:rotate(7deg) } }
</style>
