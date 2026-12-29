<script setup lang="ts">
useHead({ htmlAttrs: { lang: 'zh-CN' } })
</script>

<template>
  <!-- THESIS: Kengwang, a software developer. OWN-WORLD: voxel avatar, Geist and red accents on warm neutral surfaces. STORY: identity, software, GitHub, keys, friends. FIRST VIEWPORT: developer name beside an interactive exploded assembly. FORM: user-pinned developer portfolio, seed 5669e030. SIGNATURE: rotate and inspect the voxel build. -->
  <div class="site">
    <a class="skip-link" href="#main">跳到主要内容</a>
    <SiteHeader />
    <main id="main"><NuxtPage /></main>
    <SiteFooter />
    <NuxtRouteAnnouncer />
  </div>
</template>
