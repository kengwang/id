<script setup lang="ts">
useHead({ htmlAttrs: { lang: 'zh-CN' } })
</script>

<template>
  <!-- THESIS: A real developer's digital identity archive opens into actual work, keys and friends. OWN-WORLD: Cool gray folios, deep teal, Manrope, portrait cutout, compact rounded controls. STORY: Meet Kengwang, explore software, retrieve public keys. FIRST VIEWPORT: Large name at left; portrait folio right; three archive tabs anchor the bottom. FORM: User-pinned digital identity archive; seed user-pinned-digital-identity. SIGNATURE: The portrait folio opens once, then project selection and key-copy feedback animate in response. FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, and DESIGN.md -->
  <div class="site">
    <a class="skip-link" href="#main">跳到主要内容</a>
    <SiteHeader />
    <main id="main"><NuxtPage /></main>
    <SiteFooter />
    <NuxtRouteAnnouncer />
  </div>
</template>
