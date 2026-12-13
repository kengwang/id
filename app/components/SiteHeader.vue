<script setup lang="ts">
import { site } from '../../content/site'
const theme = useTheme()
const route = useRoute()
const links = [{ to: '/projects/', label: '项目' }, { to: '/keys/', label: '公钥' }, { to: '/friends/', label: '友链' }]
</script>

<template>
  <header class="site-header">
    <div class="shell header-inner">
      <NuxtLink to="/" class="wordmark" aria-label="k. Kengwang 首页">
        <span class="brand-symbol" aria-hidden="true">k<span>.</span></span>
        <span>Kengwang</span>
      </NuxtLink>
      <nav class="main-nav" aria-label="主导航">
        <NuxtLink v-for="link in links" :key="link.to" :to="link.to" :aria-current="route.path.startsWith(link.to.slice(0, -1)) ? 'page' : undefined">{{ link.label }}</NuxtLink>
      </nav>
      <div class="header-actions">
        <a :href="site.github" class="header-github" target="_blank" rel="noopener noreferrer">GitHub <AppIcon name="external" :size="15" /></a>
        <button class="icon-button theme-button" :aria-label="theme.label.value" :title="theme.label.value" @click="theme.cycle">
          <AppIcon :name="theme.ready.value ? theme.preference.value === 'dark' ? 'moon' : theme.preference.value === 'light' ? 'sun' : 'system' : 'system'" />
        </button>
      </div>
    </div>
  </header>
</template>
