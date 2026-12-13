<script setup lang="ts">
import { site } from '../../content/site'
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
    <div class="shell footer-bottom"><span>© {{ new Date().getFullYear() }} Kengwang</span></div>
  </footer>
</template>
