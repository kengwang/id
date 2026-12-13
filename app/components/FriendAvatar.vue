<script setup lang="ts">
defineProps<{ name: string; src: string }>()
const failed = ref(false)
</script>
<template>
  <span class="friend-avatar"><img v-if="src && !failed" :src="src" :alt="name + ' 的头像'" width="56" height="56" loading="lazy" referrerpolicy="no-referrer" @error="failed = true"><span v-else aria-hidden="true">{{ Array.from(name)[0] }}</span></span>
</template>
