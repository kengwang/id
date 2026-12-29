<script setup lang="ts">
defineProps<{ name: string; src: string }>()
const loaded = ref(false)
</script>
<template>
  <span class="friend-avatar" aria-hidden="true">
    <span>{{ Array.from(name)[0] }}</span>
    <img v-if="src" :src="src" alt="" width="56" height="56" loading="lazy" referrerpolicy="no-referrer"
      :class="{ loaded }" @load="loaded = true" @error="loaded = false" @vue:mounted="loaded = !!$event.el?.naturalWidth">
  </span>
</template>
<style scoped>
.friend-avatar { position:relative; }
.friend-avatar img { position:absolute; inset:0; opacity:0; transition:opacity .22s; }
.friend-avatar img.loaded { opacity:1; background:var(--surface-2); }
</style>
