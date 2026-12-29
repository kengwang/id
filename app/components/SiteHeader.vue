<script setup lang="ts">
const theme = useTheme()
const route = useRoute()
const mark=useMarkDrag()
const links = [{ to: '/projects/', label: '项目' }, { to: '/#activity', label: '动态' }, { to: '/keys/', label: '公钥' }, { to: '/friends/', label: '友链' }]
</script>

<template>
  <header class="site-header">
    <div class="shell header-inner">
      <NuxtLink to="/" class="wordmark" aria-label="KW. Kengwang 首页" draggable="false"
        :class="{flying:mark.flying.value}" @pointerdown="mark.down" @pointermove="mark.move"
        @pointerup="mark.up" @pointercancel="mark.up" @click.capture="mark.click">
        <PixelMark />
      </NuxtLink>
      <nav class="main-nav" aria-label="主导航">
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to" :aria-current="!link.to.includes('#') && route.path.startsWith(link.to.slice(0, -1)) ? 'page' : undefined">{{ link.label }}</NuxtLink>
      </nav>
      <div class="header-actions">
        <GravityMode/>
        <button class="icon-button theme-button" :aria-label="theme.label.value" :title="theme.label.value" @click="theme.cycle">
          <AppIcon :name="theme.ready.value ? theme.isDark.value ? 'moon' : 'sun' : 'system'" />
        </button>
      </div>
    </div>
  </header>
</template>
<style scoped>
.wordmark { touch-action:none; user-select:none; }
.wordmark.flying svg { opacity:0; }
</style>
