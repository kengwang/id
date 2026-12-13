<script setup lang="ts">
import { motion, useReducedMotion, useMotionValue, useSpring } from 'motion-v'
import { site } from '../../content/site'
const asset = useAsset()
const reduce = useReducedMotion()
const x = useMotionValue(0), y = useMotionValue(0)
const rotateX = useSpring(y, { stiffness: 160, damping: 24 })
const rotateY = useSpring(x, { stiffness: 160, damping: 24 })
function tilt(event: PointerEvent) {
  if (reduce.value || event.pointerType !== 'mouse') return
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  x.set(((event.clientX - rect.left) / rect.width - 0.5) * 7)
  y.set(-((event.clientY - rect.top) / rect.height - 0.5) * 7)
}
function reset() { x.set(0); y.set(0) }
</script>

<template>
  <section class="hero shell" aria-labelledby="hero-title">
    <div class="hero-copy">
      <h1 id="hero-title">Kengwang<span class="name-period">.</span></h1>
      <p class="hero-intro">C# / .NET 开发者<br>音乐软件与安全</p>
      <div class="hero-actions">
        <NuxtLink to="/projects/" class="button button-primary">查看项目 <AppIcon name="right" :size="18" /></NuxtLink>
        <a :href="'mailto:' + site.email" class="text-link">联系我 <AppIcon name="external" :size="16" /></a>
      </div>
    </div>
    <div class="identity-scene" @pointermove="tilt" @pointerleave="reset">
      <div class="folio-sheet folio-sheet-back" aria-hidden="true" />
      <div class="folio-sheet folio-sheet-middle" aria-hidden="true" />
      <motion.div class="identity-folio" :style="{ rotateX, rotateY, transformPerspective: 1000 }">
        <div class="portrait-wrap"><img :src="asset('images/avatar.webp')" :srcset="asset('images/avatar-230.webp') + ' 230w, ' + asset('images/avatar.webp') + ' 460w'" sizes="(max-width: 767px) 218px, 318px" alt="Kengwang 的 Minecraft 风格头像" width="460" height="460" fetchpriority="high" /></div>
        <div class="folio-caption"><strong>@kengwang</strong><a :href="site.github" target="_blank" rel="noopener noreferrer" class="icon-button" aria-label="在 GitHub 上查看 Kengwang"><AppIcon name="github" :size="25" /></a></div>
      </motion.div>
    </div>
    <div class="archive-entrances">
      <NuxtLink to="/projects/" class="archive-entrance"><span class="entrance-icon"><AppIcon name="code" :size="25" /></span><strong>项目</strong><AppIcon name="right" :size="20" /></NuxtLink>
      <NuxtLink to="/keys/" class="archive-entrance"><span class="entrance-icon"><AppIcon name="fingerprint" :size="25" /></span><strong>公钥</strong><AppIcon name="right" :size="20" /></NuxtLink>
      <NuxtLink to="/friends/" class="archive-entrance"><span class="entrance-icon"><AppIcon name="friends" :size="25" /></span><strong>友链</strong><AppIcon name="right" :size="20" /></NuxtLink>
    </div>
  </section>
</template>
